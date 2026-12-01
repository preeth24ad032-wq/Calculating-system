import express from 'express';
import {
  calculateCGPA,
  calculateTargetSGPA,
} from '../services/calculator.js';
import {
  decodeUSN,
  getSyllabus,
  VTU_COLLEGES,
  VTU_BRANCHES
} from '../services/academicEngine.js';
import {
  fetchFromVTUPortal,
  getAvailableSessions,
  getLiveCaptcha,
  scrapeVTUResult,
  VTU_EXAM_SESSIONS
} from '../services/vtuScraper.js';

const router = express.Router();

/**
 * GET /api/vtu/sessions
 * List active examination sessions on results.vtu.ac.in
 */
router.get('/vtu/sessions', async (req, res) => {
  try {
    const sessions = await getAvailableSessions();
    res.json({ success: true, sessions });
  } catch (err) {
    res.json({ success: true, sessions: VTU_EXAM_SESSIONS });
  }
});

/**
 * GET /api/vtu/captcha
 * Fetch live session cookies and fresh CAPTCHA image directly from results.vtu.ac.in
 */
router.get('/vtu/captcha', async (req, res) => {
  const sessionCode = req.query.session || 'MJ26cbcs';
  const result = await getLiveCaptcha(sessionCode);
  if (!result.success) {
    return res.status(502).json(result);
  }
  res.json(result);
});

/**
 * POST /api/vtu/scrape
 * Submit USN, CAPTCHA, and tokens to scrape official marks card from results.vtu.ac.in
 */
router.post('/vtu/scrape', async (req, res) => {
  const { usn, captchacode, captchaId, token, cookie, sessionCode = 'MJ26cbcs', scheme = '2021' } = req.body;

  if (!usn || !captchacode) {
    return res.status(400).json({ error: 'USN and CAPTCHA code are required.' });
  }

  const decoded = decodeUSN(usn);
  if (!decoded || !decoded.isValid) {
    return res.status(400).json({ error: 'Invalid VTU USN format.' });
  }

  // Execute scrape against results.vtu.ac.in
  const scrapeResult = await scrapeVTUResult({
    usn: decoded.usn,
    captchacode,
    captchaId,
    token,
    cookie,
    sessionCode,
    scheme: decoded.scheme || scheme,
    branch: decoded.branchCode
  });

  if (!scrapeResult.success) {
    return res.status(400).json(scrapeResult);
  }

  const rawData = scrapeResult.data;
  const resolvedName = rawData.studentName && !rawData.studentName.includes('Student')
    ? rawData.studentName
    : 'Name unavailable';

  const studentRecord = {
    usn: decoded.usn,
    studentName: resolvedName,
    collegeCode: decoded.collegeCode,
    collegeName: decoded.collegeName,
    branchCode: decoded.branchCode,
    branchName: decoded.branchName,
    scheme: decoded.scheme || scheme,
    admissionYear: decoded.admissionYear,
    currentSemester: rawData.semester || decoded.estimatedSem || 1,
    semesters: [
      {
        semester: rawData.semester || decoded.estimatedSem || 1,
        semesterLabel: `Semester ${rawData.semester || decoded.estimatedSem || 1}`,
        credits: rawData.subjects.reduce((acc, s) => acc + (s.credits || 3), 0),
        subjects: rawData.subjects
      }
    ]
  };

  const calculated = calculateCGPA(studentRecord.semesters, studentRecord.scheme);

  const finalResponse = {
    usn: decoded.usn,
    studentName: resolvedName,
    collegeCode: decoded.collegeCode,
    collegeName: decoded.collegeName,
    branchCode: decoded.branchCode,
    branchName: decoded.branchName,
    scheme: decoded.scheme || scheme,
    admissionYear: decoded.admissionYear,
    currentSemester: studentRecord.currentSemester,
    dataSource: 'vtu_live_portal',
    sourceNotice: `Scraped directly from results.vtu.ac.in (${scrapeResult.sessionTitle || sessionCode})`,
    resultSession: {
      code: scrapeResult.sessionCode,
      title: scrapeResult.sessionTitle,
      isReval: rawData.isRevalued
    },
    cgpa: calculated.cgpa,
    totalCredits: calculated.totalCredits,
    passedCredits: calculated.passedCredits,
    totalPoints: calculated.totalPoints,
    percentageVTU: calculated.percentageVTU,
    percentageAICTE: calculated.percentageAICTE,
    classification: calculated.classification,
    totalBacklogs: calculated.totalBacklogs,
    gradeCounts: calculated.gradeCounts,
    backlogSubjects: calculated.backlogSubjects,
    revaluationSummary: calculated.revaluationSummary,
    semesters: calculated.semesters
  };

  res.json({
    success: true,
    data: finalResponse
  });
});

/**
 * GET /api/results/:usn
 * Main endpoint to fetch or calculate student grades by USN
 */
router.get('/results/:usn', async (req, res) => {
  const { usn } = req.params;

  if (!usn) {
    return res.status(400).json({ error: 'USN is required' });
  }

  const decoded = decodeUSN(usn);
  if (!decoded || !decoded.isValid) {
    return res.status(400).json({
      error: 'Invalid VTU USN format.',
      hint: 'Expected format: region code, college code, admission year, branch code, and three-digit roll number.'
    });
  }

  const portalResult = await fetchFromVTUPortal(decoded.usn);
  return res.status(503).json({
    error: portalResult?.message || 'Live marks are not available through automatic lookup.',
    hint: 'Use the VTU Results Portal scraper and enter the CAPTCHA for each examination cycle.'
  });
});

/**
 * POST /api/calculate
 * Real-time recalculation endpoint for manual mode or grade edits
 */
router.post('/calculate', (req, res) => {
  const { semesters, scheme = '2021' } = req.body;

  if (!semesters || !Array.isArray(semesters)) {
    return res.status(400).json({ error: 'semesters array is required' });
  }

  const result = calculateCGPA(semesters, scheme);
  res.json(result);
});

/**
 * POST /api/planner
 * Target CGPA calculator
 */
router.post('/planner', (req, res) => {
  const { currentCGPA, completedCredits, targetCGPA, remainingCredits } = req.body;

  if (currentCGPA === undefined || !completedCredits || !targetCGPA || !remainingCredits) {
    return res.status(400).json({ error: 'Missing parameters for target planning' });
  }

  const plan = calculateTargetSGPA(
    Number(currentCGPA),
    Number(completedCredits),
    Number(targetCGPA),
    Number(remainingCredits)
  );

  res.json(plan);
});

/**
 * GET /api/syllabus/:scheme/:branch/:sem
 * Get syllabus template for manual entry
 */
router.get('/syllabus/:scheme/:branch/:sem', (req, res) => {
  const { scheme, branch, sem } = req.params;
  const subjects = getSyllabus(scheme, branch.toUpperCase(), parseInt(sem, 10));
  if (subjects.length === 0) {
    return res.status(404).json({
      error: `No syllabus template is available for ${scheme} scheme, ${branch.toUpperCase()} branch, semester ${sem}.`
    });
  }
  res.json({ scheme, branch: branch.toUpperCase(), semester: parseInt(sem, 10), subjects });
});

/**
 * GET /api/metadata
 * Return university colleges and branches metadata
 */
router.get('/metadata', (req, res) => {
  res.json({
    colleges: VTU_COLLEGES,
    branches: VTU_BRANCHES
  });
});

export default router;
