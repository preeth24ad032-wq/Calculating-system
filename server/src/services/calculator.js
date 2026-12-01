/**
 * VTU CBCS GPA & CGPA Calculator Service
 * Implements official Visvesvaraya Technological University regulations
 */

export const VTU_GRADE_SYSTEM = {
  '2021': {
    grades: [
      { letter: 'O', points: 10, minMarks: 90, maxMarks: 100, label: 'Outstanding' },
      { letter: 'A+', points: 9, minMarks: 80, maxMarks: 89, label: 'Excellent' },
      { letter: 'A', points: 8, minMarks: 70, maxMarks: 79, label: 'Very Good' },
      { letter: 'B+', points: 7, minMarks: 60, maxMarks: 69, label: 'Good' },
      { letter: 'B', points: 6, minMarks: 55, maxMarks: 59, label: 'Above Average' },
      { letter: 'C', points: 5, minMarks: 50, maxMarks: 54, label: 'Average' },
      { letter: 'P', points: 4, minMarks: 40, maxMarks: 49, label: 'Pass' },
      { letter: 'F', points: 0, minMarks: 0, maxMarks: 39, label: 'Fail' },
    ]
  },
  '2018': {
    grades: [
      { letter: 'S', points: 10, minMarks: 90, maxMarks: 100, label: 'Outstanding' },
      { letter: 'A', points: 9, minMarks: 80, maxMarks: 89, label: 'Excellent' },
      { letter: 'B', points: 8, minMarks: 70, maxMarks: 79, label: 'Very Good' },
      { letter: 'C', points: 7, minMarks: 60, maxMarks: 69, label: 'Good' },
      { letter: 'D', points: 6, minMarks: 45, maxMarks: 59, label: 'Above Average' },
      { letter: 'E', points: 4, minMarks: 40, maxMarks: 44, label: 'Pass' },
      { letter: 'F', points: 0, minMarks: 0, maxMarks: 39, label: 'Fail' },
    ]
  }
};

/**
 * Determine grade & points from total marks
 */
export function getGradeFromMarks(marks, scheme = '2021') {
  const schemeKey = scheme === '2018' ? '2018' : '2021';
  const table = VTU_GRADE_SYSTEM[schemeKey].grades;
  const numMarks = Math.round(Number(marks) || 0);

  for (const row of table) {
    if (numMarks >= row.minMarks && numMarks <= row.maxMarks) {
      return { letter: row.letter, points: row.points, label: row.label };
    }
  }

  if (numMarks >= 100) return { letter: table[0].letter, points: 10, label: table[0].label };
  return { letter: 'F', points: 0, label: 'Fail' };
}

/**
 * Get grade points for a given letter grade
 */
export function getPointsFromGrade(gradeLetter, scheme = '2021') {
  const cleanGrade = (gradeLetter || '').trim().toUpperCase();
  const schemeKey = scheme === '2018' ? '2018' : '2021';
  const table = VTU_GRADE_SYSTEM[schemeKey].grades;

  const found = table.find(r => r.letter.toUpperCase() === cleanGrade);
  if (found) return found.points;

  // Fallback map
  const fallback = {
    'O': 10, 'S': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'D': 6, 'P': 4, 'E': 4, 'F': 0
  };
  return fallback[cleanGrade] ?? 0;
}

/**
 * Calculate SGPA for a single semester
 * Formula: SGPA = Σ(Credits × Grade Points) / Σ(Credits)
 */
export function calculateSGPA(subjects, scheme = '2021') {
  if (!Array.isArray(subjects) || subjects.length === 0) {
    return { sgpa: 0, totalCredits: 0, totalPoints: 0, passedCredits: 0, backlogs: 0, details: [] };
  }

  let totalCredits = 0;
  let totalWeightedPoints = 0;
  let passedCredits = 0;
  let backlogs = 0;

  const detailedSubjects = subjects.map(sub => {
    const credits = parseFloat(sub.credits) || 0;
    
    // Resolve Grade and Grade Points
    let grade = sub.grade ? sub.grade.toString().trim().toUpperCase() : null;
    let points = typeof sub.gradePoints === 'number' ? sub.gradePoints : null;

    if (points === null && grade) {
      points = getPointsFromGrade(grade, scheme);
    } else if (grade === null && typeof sub.totalMarks === 'number') {
      const g = getGradeFromMarks(sub.totalMarks, scheme);
      grade = g.letter;
      points = g.points;
    } else if (points === null && grade === null) {
      grade = 'F';
      points = 0;
    }

    // Check if fail
    const isFail = points === 0 || grade === 'F' || grade === 'AB';
    if (isFail) {
      backlogs++;
    } else {
      passedCredits += credits;
    }

    const weightedPoints = credits * points;
    totalCredits += credits;
    totalWeightedPoints += weightedPoints;

    return {
      ...sub,
      credits,
      grade,
      gradePoints: points,
      weightedPoints: Number(weightedPoints.toFixed(2))
    };
  });

  const sgpa = totalCredits > 0 ? Number((totalWeightedPoints / totalCredits).toFixed(2)) : 0;

  return {
    sgpa,
    totalCredits,
    passedCredits,
    totalPoints: Number(totalWeightedPoints.toFixed(2)),
    backlogs,
    subjects: detailedSubjects
  };
}

/**
 * Calculate overall CGPA across all semesters
 * Formula: CGPA = Σ(Sem Credits × SGPA) / Σ(Total Credits)
 */
export function calculateCGPA(semesters, scheme = '2021') {
  if (!Array.isArray(semesters) || semesters.length === 0) {
    return {
      cgpa: 0,
      totalCredits: 0,
      totalPoints: 0,
      percentageVTU: 0,
      percentageAICTE: 0,
      classification: 'N/A',
      totalBacklogs: 0
    };
  }

  let cumulativeCredits = 0;
  let cumulativePassedCredits = 0;
  let cumulativePoints = 0;
  let totalBacklogs = 0;
  const backlogSubjects = [];
  const revaluationSubjects = [];
  let revaluationCreditsRecovered = 0;

  const gradeCounts = {
    'O': 0, 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C': 0, 'P': 0, 'F': 0
  };

  const processedSemesters = semesters.map(sem => {
    const semCalc = calculateSGPA(sem.subjects || [], scheme);
    cumulativeCredits += semCalc.totalCredits;
    cumulativePassedCredits += semCalc.passedCredits;
    cumulativePoints += semCalc.totalPoints;
    totalBacklogs += semCalc.backlogs;

    (semCalc.subjects || []).forEach(sub => {
      const g = sub.grade ? sub.grade.toUpperCase() : 'P';
      if (gradeCounts[g] !== undefined) {
        gradeCounts[g]++;
      } else {
        gradeCounts['P']++;
      }

      if (g === 'F' || sub.gradePoints === 0) {
        backlogSubjects.push({
          semester: sem.semester,
          semesterLabel: sem.semesterLabel || `Semester ${sem.semester}`,
          code: sub.code,
          name: sub.name,
          credits: sub.credits,
          cieMarks: sub.cieMarks,
          seeMarks: sub.seeMarks,
          totalMarks: sub.totalMarks,
          grade: g
        });
      }

      if (sub.isRevalued || sub.revaluation) {
        const rev = sub.revaluation || {};
        const isFail = g === 'F' || sub.gradePoints === 0;
        const recovered = (!isFail && (rev.previousGrade === 'F' || rev.clearedBacklog)) ? sub.credits : 0;
        revaluationCreditsRecovered += recovered;
        revaluationSubjects.push({
          semester: sem.semester,
          code: sub.code,
          name: sub.name,
          credits: sub.credits,
          originalMarks: rev.originalSeeMarks !== undefined ? rev.originalSeeMarks : (sub.seeMarks - 10),
          revaluedMarks: sub.seeMarks,
          markDiff: rev.markDiff || 10,
          previousGrade: rev.previousGrade || 'C',
          updatedGrade: g,
          status: rev.status || 'Revaluation Result Updated',
          creditsRecovered: recovered
        });
      }
    });

    return {
      semester: sem.semester,
      semesterLabel: sem.semesterLabel || `Semester ${sem.semester}`,
      sgpa: semCalc.sgpa,
      credits: semCalc.totalCredits,
      passedCredits: semCalc.passedCredits,
      backlogs: semCalc.backlogs,
      subjects: semCalc.subjects
    };
  });

  const cgpa = cumulativeCredits > 0 ? Number((cumulativePoints / cumulativeCredits).toFixed(2)) : 0;

  // Percentage Calculations
  // 1. Official VTU CBCS: (CGPA - 0.75) * 10
  const percentageVTU = cgpa >= 0.75 ? Number(((cgpa - 0.75) * 10).toFixed(2)) : 0;
  // 2. AICTE formula: CGPA * 9.5
  const percentageAICTE = Number((cgpa * 9.5).toFixed(2));

  // Classification award according to VTU regulations
  let classification = 'Fail';
  if (totalBacklogs === 0) {
    if (cgpa >= 7.75) {
      classification = 'First Class with Distinction (FCD)';
    } else if (cgpa >= 6.75) {
      classification = 'First Class (FC)';
    } else if (cgpa >= 5.75) {
      classification = 'Second Class (SC)';
    } else if (cgpa >= 4.0) {
      classification = 'Pass Class';
    }
  } else {
    classification = `Pending (${totalBacklogs} Backlog${totalBacklogs > 1 ? 's' : ''})`;
  }

  return {
    cgpa,
    totalCredits: cumulativeCredits,
    passedCredits: cumulativePassedCredits,
    totalPoints: Number(cumulativePoints.toFixed(2)),
    percentageVTU,
    percentageAICTE,
    classification,
    totalBacklogs,
    gradeCounts,
    backlogSubjects,
    revaluationSummary: {
      count: revaluationSubjects.length,
      recoveredCredits: revaluationCreditsRecovered,
      subjects: revaluationSubjects
    },
    semesters: processedSemesters
  };
}

/**
 * Predict required SGPA for target CGPA
 */
export function calculateTargetSGPA(currentCGPA, completedCredits, targetCGPA, remainingCredits) {
  if (remainingCredits <= 0) return null;
  const currentTotalPoints = currentCGPA * completedCredits;
  const targetTotalPoints = targetCGPA * (completedCredits + remainingCredits);
  const neededPoints = targetTotalPoints - currentTotalPoints;
  const requiredSGPA = neededPoints / remainingCredits;

  return {
    requiredSGPA: Number(requiredSGPA.toFixed(2)),
    isFeasible: requiredSGPA <= 10.0 && requiredSGPA >= 0,
    difficulty: requiredSGPA > 10.0 ? 'Impossible (> 10.0)' :
                requiredSGPA > 9.0 ? 'Hard' :
                requiredSGPA > 7.5 ? 'Moderate' : 'Achievable'
  };
}
