/**
 * VTU CBCS SGPA & CGPA Calculation Utilities
 * Computes SGPA and CGPA strictly from database-stored credits and grade points.
 */

const GRADE_POINT_MAP = {
  O: 10,
  S: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  D: 6,
  P: 4,
  E: 4,
  F: 0,
  AB: 0,
  FAIL: 0
};

export function deriveGradeFromMarks(totalMarks) {
  const m = Math.round(Number(totalMarks) || 0);
  if (m >= 90) return { grade: 'O', gradePoints: 10 };
  if (m >= 80) return { grade: 'A+', gradePoints: 9 };
  if (m >= 70) return { grade: 'A', gradePoints: 8 };
  if (m >= 60) return { grade: 'B+', gradePoints: 7 };
  if (m >= 55) return { grade: 'B', gradePoints: 6 };
  if (m >= 50) return { grade: 'C', gradePoints: 5 };
  if (m >= 40) return { grade: 'P', gradePoints: 4 };
  return { grade: 'F', gradePoints: 0 };
}

export function resolveGradePoints(grade, explicitGradePoints, totalMarks) {
  if (explicitGradePoints !== null && explicitGradePoints !== undefined && explicitGradePoints !== '') {
    const parsed = Number(explicitGradePoints);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (grade) {
    const key = String(grade).trim().toUpperCase();
    if (key in GRADE_POINT_MAP) return GRADE_POINT_MAP[key];
  }
  if (totalMarks !== null && totalMarks !== undefined) {
    return deriveGradeFromMarks(totalMarks).gradePoints;
  }
  return 0;
}

export function isSubjectPassed(subject) {
  if (typeof subject.isPassed === 'boolean') return subject.isPassed;
  const statusStr = String(subject.status || '').trim().toUpperCase();
  if (statusStr === 'P' || statusStr === 'PASS' || statusStr === 'PASSED') return true;
  if (statusStr === 'F' || statusStr === 'FAIL' || statusStr === 'FAILED' || statusStr === 'AB') return false;
  const grade = String(subject.grade || '').trim().toUpperCase();
  if (grade === 'F' || grade === 'AB' || grade === 'FAIL') return false;
  return Number(subject.gradePoints) > 0;
}

/**
 * Compute per-semester metrics and overall CGPA from normalized database records.
 * @param {Array} rawSemesters
 * @returns {Object}
 */
export function calculateAcademicSummary(rawSemesters) {
  if (!Array.isArray(rawSemesters) || rawSemesters.length === 0) {
    return {
      cgpa: 0,
      latestSgpa: 0,
      latestSemesterLabel: null,
      totalSemesters: 0,
      totalCredits: 0,
      passedCredits: 0,
      totalMarksObtained: 0,
      overallStatus: 'N/A',
      percentageVTU: 0,
      classification: 'No Results',
      totalBacklogs: 0,
      semesters: []
    };
  }

  let cumulativeCredits = 0;
  let cumulativePassedCredits = 0;
  let cumulativeWeightedPoints = 0;
  let overallMarks = 0;
  let overallBacklogs = 0;

  const sorted = [...rawSemesters].sort((a, b) => a.semester - b.semester);

  const semesters = sorted.map((sem) => {
    let semCredits = 0;
    let semPassedCredits = 0;
    let semWeightedPoints = 0;
    let semMarks = 0;
    let passedSubjects = 0;
    let failedSubjects = 0;

    const subjects = (sem.subjects || []).map((sub) => {
      const credits = Number(sub.credits) || 0;
      const internalMarks = Number(sub.internalMarks) || 0;
      const externalMarks = Number(sub.externalMarks) || 0;
      const totalMarks =
        sub.totalMarks !== null && sub.totalMarks !== undefined
          ? Number(sub.totalMarks) || 0
          : internalMarks + externalMarks;

      const derived = deriveGradeFromMarks(totalMarks);
      const grade = (sub.grade ? String(sub.grade).trim().toUpperCase() : derived.grade);
      const gradePoints = resolveGradePoints(grade, sub.gradePoints, totalMarks);
      const passed = isSubjectPassed({ ...sub, grade, gradePoints });

      if (passed) {
        passedSubjects++;
        semPassedCredits += credits;
      } else {
        failedSubjects++;
      }

      const weightedPoints = credits * gradePoints;
      semCredits += credits;
      semWeightedPoints += weightedPoints;
      semMarks += totalMarks;

      return {
        ...sub,
        credits,
        internalMarks,
        externalMarks,
        totalMarks,
        grade,
        gradePoints,
        weightedPoints: Number(weightedPoints.toFixed(2)),
        passed,
        statusLabel: passed ? 'Pass' : 'Fail'
      };
    });

    // Calculate SGPA from credits and grade points; fall back to stored SGPA only if no subject credits exist
    const computedSgpa =
      semCredits > 0
        ? Number((semWeightedPoints / semCredits).toFixed(2))
        : (typeof sem.storedSgpa === 'number' ? Number(sem.storedSgpa.toFixed(2)) : 0);

    const totalMarksObtained =
      subjects.length > 0 ? semMarks : (Number(sem.storedTotalMarks) || 0);

    const hasFailures =
      subjects.length > 0
        ? failedSubjects > 0
        : String(sem.storedStatus || '').toUpperCase().includes('FAIL');

    const resultStatus =
      subjects.length === 0 && !sem.storedStatus
        ? 'Pending'
        : hasFailures
          ? 'Fail'
          : 'Pass';

    cumulativeCredits += semCredits;
    cumulativePassedCredits += semPassedCredits;
    cumulativeWeightedPoints += semWeightedPoints;
    overallMarks += totalMarksObtained;
    overallBacklogs += failedSubjects;

    return {
      ...sem,
      sgpa: computedSgpa,
      credits: semCredits,
      passedCredits: semPassedCredits,
      totalMarksObtained,
      totalSubjects: subjects.length,
      passedSubjects,
      failedSubjects,
      resultStatus,
      subjects
    };
  });

  // Overall CGPA = Σ(credits × grade_points) / Σ(credits) across all semesters
  let cgpa = 0;
  if (cumulativeCredits > 0) {
    cgpa = Number((cumulativeWeightedPoints / cumulativeCredits).toFixed(2));
  } else if (semesters.length > 0) {
    const validSems = semesters.filter((s) => s.sgpa > 0);
    if (validSems.length > 0) {
      cgpa = Number(
        (validSems.reduce((sum, s) => sum + s.sgpa, 0) / validSems.length).toFixed(2)
      );
    }
  }

  const latestSem = semesters[semesters.length - 1];
  const latestSgpa = latestSem ? latestSem.sgpa : 0;
  const anyFail = semesters.some((s) => s.resultStatus === 'Fail');
  const overallStatus = semesters.length === 0 ? 'N/A' : anyFail ? 'Fail' : 'Pass';
  const percentageVTU = cgpa >= 0.75 ? Number(((cgpa - 0.75) * 10).toFixed(2)) : 0;

  let classification = 'Pass Class';
  if (overallBacklogs > 0 || anyFail) {
    classification = `Fail (${overallBacklogs} Backlog${overallBacklogs === 1 ? '' : 's'})`;
  } else if (cgpa >= 7.75) {
    classification = 'First Class with Distinction';
  } else if (cgpa >= 6.75) {
    classification = 'First Class';
  } else if (cgpa >= 5.75) {
    classification = 'Second Class';
  } else if (cgpa < 4.0 && semesters.length > 0) {
    classification = 'Fail';
  }

  return {
    cgpa,
    latestSgpa,
    latestSemesterLabel: latestSem?.semesterName || `Semester ${latestSem?.semester}`,
    totalSemesters: semesters.length,
    totalCredits: cumulativeCredits,
    passedCredits: cumulativePassedCredits,
    totalMarksObtained: overallMarks,
    overallStatus,
    percentageVTU,
    classification,
    totalBacklogs: overallBacklogs,
    semesters
  };
}
