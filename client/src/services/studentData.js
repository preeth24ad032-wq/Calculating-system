/**
 * Supabase Student Academic Data Service
 * Fetches only the authenticated student's own records while respecting RLS policies.
 */

import { calculateAcademicSummary } from '../utils/gpaCalculator';

function getClient() {
  if (typeof window !== 'undefined' && window.supabaseClient) {
    return window.supabaseClient;
  }
  return null;
}

function getTables() {
  if (typeof window !== 'undefined' && window.DB_TABLES) {
    return window.DB_TABLES;
  }
  return {
    SCHEMES: 'schemes',
    BRANCHES: 'branches',
    STUDENTS: 'students',
    SUBJECTS: 'subjects',
    SEMESTER_RESULTS: 'semester_results',
    SUBJECT_RESULTS: 'subject_results'
  };
}

/**
 * Fetch the logged-in student's profile from 'students' + linked scheme & branch.
 */
export async function fetchStudentProfile(user) {
  const client = getClient();
  if (!client || !user?.id) {
    throw new Error('Authentication session is not active.');
  }

  const TABLES = getTables();

  const { data: studentRow, error: studentErr } = await client
    .from(TABLES.STUDENTS)
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (studentErr) {
    throw new Error(`Unable to load student profile: ${studentErr.message}`);
  }

  let scheme = null;
  let branch = null;

  const schemeId = studentRow?.scheme_id || user.user_metadata?.scheme_id || null;
  const branchId = studentRow?.branch_id || user.user_metadata?.branch_id || null;

  if (schemeId) {
    const { data } = await client
      .from(TABLES.SCHEMES)
      .select('id, scheme_name, scheme_year')
      .eq('id', schemeId)
      .maybeSingle();
    if (data) scheme = data;
  }

  if (branchId) {
    const { data } = await client
      .from(TABLES.BRANCHES)
      .select('id, branch_code, branch_name')
      .eq('id', branchId)
      .maybeSingle();
    if (data) branch = data;
  }

  return {
    id: user.id,
    email: user.email || '',
    studentName: studentRow?.student_name || user.user_metadata?.student_name || 'Student',
    usn: (studentRow?.usn || user.user_metadata?.usn || '').toUpperCase(),
    schemeId: scheme?.id || schemeId,
    schemeName: scheme?.scheme_name || (scheme?.scheme_year ? `${scheme.scheme_year} Scheme` : null),
    schemeYear: scheme?.scheme_year || null,
    branchId: branch?.id || branchId,
    branchCode: branch?.branch_code || null,
    branchName: branch?.branch_name || null,
    createdAt: studentRow?.created_at || user.created_at || null
  };
}

/**
 * Normalize a subject_results row (supporting flexible column names and optional joined subject row).
 */
function normalizeSubjectRow(row, subjectLookup) {
  const joinedSubject = row.subjects || (row.subject_id ? subjectLookup.get(row.subject_id) : null) || {};

  const code =
    row.subject_code ||
    row.code ||
    joinedSubject.subject_code ||
    joinedSubject.code ||
    'N/A';

  const name =
    row.subject_name ||
    row.name ||
    row.title ||
    joinedSubject.subject_name ||
    joinedSubject.name ||
    joinedSubject.title ||
    'Untitled Subject';

  const credits =
    row.credits ??
    joinedSubject.credits ??
    0;

  const internalMarks =
    row.internal_marks ??
    row.cie_marks ??
    row.ia_marks ??
    row.internal ??
    0;

  const externalMarks =
    row.external_marks ??
    row.see_marks ??
    row.ea_marks ??
    row.external ??
    0;

  const totalMarks =
    row.total_marks ??
    row.marks ??
    (Number(internalMarks) + Number(externalMarks));

  const grade = row.grade ?? row.letter_grade ?? null;
  const gradePoints = row.grade_points ?? row.gp ?? null;
  const status = row.result_status ?? row.status ?? row.result ?? null;
  const isPassed = typeof row.is_passed === 'boolean' ? row.is_passed : undefined;

  return {
    id: row.id,
    semesterResultId: row.semester_result_id ?? row.sem_result_id ?? null,
    semester: row.semester ?? row.semester_number ?? joinedSubject.semester ?? null,
    code: String(code).toUpperCase(),
    name: String(name),
    credits: Number(credits) || 0,
    internalMarks: Number(internalMarks) || 0,
    externalMarks: Number(externalMarks) || 0,
    totalMarks: Number(totalMarks) || 0,
    grade,
    gradePoints: gradePoints !== null && gradePoints !== undefined ? Number(gradePoints) : null,
    status,
    isPassed
  };
}

/**
 * Fetch the logged-in student's semester_results and subject_results from Supabase.
 * Strictly scopes queries to the authenticated student (user.id) and relies on Supabase RLS.
 */
export async function fetchStudentAcademicResults(user) {
  const client = getClient();
  if (!client || !user?.id) {
    throw new Error('Authentication session is not active.');
  }

  const TABLES = getTables();

  // 1. Fetch semester_results for the logged-in student
  const { data: semRows, error: semErr } = await client
    .from(TABLES.SEMESTER_RESULTS)
    .select('*')
    .eq('student_id', user.id);

  if (semErr) {
    throw new Error(`Unable to fetch semester results: ${semErr.message}`);
  }

  const semesterRows = semRows || [];
  if (semesterRows.length === 0) {
    return calculateAcademicSummary([]);
  }

  const semIds = semesterRows.map((s) => s.id).filter(Boolean);

  // 2. Fetch subject_results linked to these semester_results (or directly by student_id)
  let rawSubjectRows = [];
  if (semIds.length > 0) {
    const { data: subjRowsBySem, error: subjSemErr } = await client
      .from(TABLES.SUBJECT_RESULTS)
      .select('*')
      .in('semester_result_id', semIds);

    if (!subjSemErr && Array.isArray(subjRowsBySem)) {
      rawSubjectRows = subjRowsBySem;
    } else {
      // Fallback: some schemas link subject_results directly via student_id
      const { data: subjRowsByStudent, error: subjStudentErr } = await client
        .from(TABLES.SUBJECT_RESULTS)
        .select('*')
        .eq('student_id', user.id);

      if (subjStudentErr) {
        throw new Error(`Unable to fetch subject results: ${subjStudentErr.message}`);
      }
      rawSubjectRows = subjRowsByStudent || [];
    }
  }

  // 3. Fetch referenced subjects metadata from 'subjects' table if subject_ids are present
  const subjectIds = [...new Set(rawSubjectRows.map((r) => r.subject_id).filter(Boolean))];
  const subjectLookup = new Map();

  if (subjectIds.length > 0) {
    const { data: subjectsData } = await client
      .from(TABLES.SUBJECTS)
      .select('*')
      .in('id', subjectIds);

    if (Array.isArray(subjectsData)) {
      subjectsData.forEach((s) => subjectLookup.set(s.id, s));
    }
  }

  // 4. Group normalized subjects under their respective semester
  const subjectsBySemResultId = new Map();
  const subjectsBySemNumber = new Map();

  rawSubjectRows.forEach((row) => {
    const normalized = normalizeSubjectRow(row, subjectLookup);
    if (normalized.semesterResultId) {
      const list = subjectsBySemResultId.get(normalized.semesterResultId) || [];
      list.push(normalized);
      subjectsBySemResultId.set(normalized.semesterResultId, list);
    } else if (normalized.semester) {
      const list = subjectsBySemNumber.get(Number(normalized.semester)) || [];
      list.push(normalized);
      subjectsBySemNumber.set(Number(normalized.semester), list);
    }
  });

  const formattedSemesters = semesterRows.map((semRow, index) => {
    const semNum = Number(
      semRow.semester ?? semRow.semester_number ?? semRow.sem_no ?? (index + 1)
    );
    const semName =
      semRow.semester_name ||
      semRow.semester_label ||
      `Semester ${semNum}`;

    const subjects =
      subjectsBySemResultId.get(semRow.id) ||
      subjectsBySemNumber.get(semNum) ||
      [];

    return {
      id: semRow.id,
      semester: semNum,
      semesterName: semName,
      academicYear: semRow.academic_year || semRow.exam_session || null,
      storedSgpa: semRow.sgpa !== null && semRow.sgpa !== undefined ? Number(semRow.sgpa) : null,
      storedTotalMarks: semRow.total_marks ?? null,
      storedStatus: semRow.result_status ?? semRow.status ?? null,
      subjects
    };
  });

  return calculateAcademicSummary(formattedSemesters);
}
