import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  BookOpen,
  Award,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function SemesterDetailView({
  academicData,
  selectedSemester,
  onSelectSemester,
  onBackToDashboard,
  loading,
  error
}) {
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass-card rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-3">
          <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading subject-wise results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass-card rounded-2xl p-6 border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <span className="text-sm text-rose-700 dark:text-rose-300">{error}</span>
        </div>
      </div>
    );
  }

  const semesters = academicData?.semesters || [];

  if (semesters.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="glass-card rounded-2xl p-10 text-center border border-dashed border-slate-300 dark:border-slate-700">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-heading text-lg font-bold text-slate-900 dark:text-white">
            No Results Available
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            No semester or subject results have been recorded for your account yet.
          </p>
        </div>
      </div>
    );
  }

  const currentSem =
    semesters.find((s) => s.semester === selectedSemester) || semesters[0];
  const subjects = currentSem?.subjects || [];
  const isPass = currentSem?.resultStatus === 'Pass';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Bar: Back + Semester Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {semesters.map((sem) => {
            const active = sem.semester === currentSem.semester;
            return (
              <button
                key={sem.id || sem.semester}
                type="button"
                onClick={() => onSelectSemester(sem.semester)}
                className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400'
                }`}
              >
                <span>Sem {sem.semester}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                    active ? 'bg-blue-700 text-blue-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {sem.sgpa.toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Semester Summary Header */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/90 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {currentSem.semesterName || `Semester ${currentSem.semester}`}
            </h1>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                isPass
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
              }`}
            >
              {isPass ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              <span>{currentSem.resultStatus}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Subject-wise Marks, Grades, Credits & SGPA Breakdown
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center sm:text-right">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              SGPA
            </span>
            <span className="font-heading text-xl font-black font-mono text-blue-600 dark:text-blue-400">
              {currentSem.sgpa.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Total Marks
            </span>
            <span className="font-heading text-xl font-bold font-mono text-slate-900 dark:text-white">
              {currentSem.totalMarksObtained}
            </span>
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Credits
            </span>
            <span className="font-heading text-xl font-bold font-mono text-slate-900 dark:text-white">
              {currentSem.credits}
            </span>
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Passed / Failed
            </span>
            <span className="font-heading text-xl font-bold font-mono text-slate-900 dark:text-white">
              <span className="text-emerald-600 dark:text-emerald-400">{currentSem.passedSubjects}</span>
              {' / '}
              <span className={currentSem.failedSubjects > 0 ? 'text-rose-600 dark:text-rose-400' : ''}>
                {currentSem.failedSubjects}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Subject-wise Marks Table */}
      <div className="glass-card rounded-2xl shadow-md border border-slate-200/90 dark:border-slate-800 overflow-hidden">
        {subjects.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No subject-level records found for this semester.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-900/90 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3.5 px-4 font-mono">Subject Code</th>
                  <th className="py-3.5 px-4">Subject Name</th>
                  <th className="py-3.5 px-3 text-center">Internal Marks</th>
                  <th className="py-3.5 px-3 text-center">External Marks</th>
                  <th className="py-3.5 px-3 text-center">Total Marks</th>
                  <th className="py-3.5 px-3 text-center">Grade</th>
                  <th className="py-3.5 px-3 text-center">Grade Points</th>
                  <th className="py-3.5 px-3 text-center">Credits</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs sm:text-sm">
                {subjects.map((sub, idx) => (
                  <tr
                    key={sub.id || `${sub.code}-${idx}`}
                    className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                      !sub.passed ? 'bg-rose-50/40 dark:bg-rose-950/20' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {sub.code}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200 min-w-[200px]">
                      {sub.name}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-slate-700 dark:text-slate-300">
                      {sub.internalMarks}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-slate-700 dark:text-slate-300">
                      {sub.externalMarks}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-900 dark:text-white">
                      {sub.totalMarks}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-bold ${
                          sub.passed
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                        }`}
                      >
                        {sub.grade}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {sub.gradePoints}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-slate-700 dark:text-slate-300">
                      {sub.credits}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          sub.passed
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {sub.passed ? 'Pass' : 'Fail'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Overall CGPA Footer Note */}
      <div className="glass-card rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>SGPA = Σ(Credits × Grade Points) / Σ(Credits)</span>
        </span>
        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
          Overall CGPA: {academicData?.cgpa?.toFixed(2) || '0.00'}
        </span>
      </div>
    </div>
  );
}
