import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Edit2,
  Check,
  AlertCircle,
  HelpCircle,
  TrendingUp
} from 'lucide-react';

const VTU_GRADE_OPTIONS = [
  { letter: 'O', points: 10, label: 'Outstanding (90-100)' },
  { letter: 'A+', points: 9, label: 'Excellent (80-89)' },
  { letter: 'A', points: 8, label: 'Very Good (70-79)' },
  { letter: 'B+', points: 7, label: 'Good (60-69)' },
  { letter: 'B', points: 6, label: 'Above Average (55-59)' },
  { letter: 'C', points: 5, label: 'Average (50-54)' },
  { letter: 'P', points: 4, label: 'Pass (40-49)' },
  { letter: 'F', points: 0, label: 'Fail (<40)' },
];

export default function SemesterView({
  semesters,
  activeSemNumber,
  setActiveSemNumber,
  onUpdateSubject,
  onAddSubject,
  onDeleteSubject,
  scheme = '2021',
  studentName = '',
  usn = ''
}) {
  const [editingRowIndex, setEditingRowIndex] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubject, setNewSubject] = useState({
    code: '',
    name: '',
    credits: 3,
    cieMarks: 40,
    seeMarks: 40,
    grade: 'A+',
    gradePoints: 9
  });

  if (!semesters || semesters.length === 0) return null;

  const currentSem = semesters.find(s => s.semester === activeSemNumber) || semesters[0];
  const subjects = currentSem?.subjects || [];

  const handleGradeChange = (subIndex, newGrade) => {
    const found = VTU_GRADE_OPTIONS.find(g => g.letter === newGrade);
    const gradePoints = found ? found.points : 0;
    onUpdateSubject(activeSemNumber, subIndex, {
      ...subjects[subIndex],
      grade: newGrade,
      gradePoints
    });
  };

  const handleMarksChange = (subIndex, field, value) => {
    const num = Math.max(0, Math.min(field === 'totalMarks' ? 100 : 50, Number(value) || 0));
    const updatedSub = { ...subjects[subIndex], [field]: num };

    if (field === 'cieMarks' || field === 'seeMarks') {
      const cie = field === 'cieMarks' ? num : (subjects[subIndex].cieMarks || 0);
      const see = field === 'seeMarks' ? num : (subjects[subIndex].seeMarks || 0);
      updatedSub.totalMarks = cie + see;

      // Auto compute grade from total marks
      const tot = updatedSub.totalMarks;
      let g = 'F', gp = 0;
      if (tot >= 90) { g = 'O'; gp = 10; }
      else if (tot >= 80) { g = 'A+'; gp = 9; }
      else if (tot >= 70) { g = 'A'; gp = 8; }
      else if (tot >= 60) { g = 'B+'; gp = 7; }
      else if (tot >= 55) { g = 'B'; gp = 6; }
      else if (tot >= 50) { g = 'C'; gp = 5; }
      else if (tot >= 40) { g = 'P'; gp = 4; }
      updatedSub.grade = g;
      updatedSub.gradePoints = gp;
    }

    onUpdateSubject(activeSemNumber, subIndex, updatedSub);
  };

  const handleCreditsChange = (subIndex, value) => {
    const credits = Math.max(0, Math.min(10, parseFloat(value) || 0));
    onUpdateSubject(activeSemNumber, subIndex, {
      ...subjects[subIndex],
      credits
    });
  };

  const handleSaveNewSubject = (e) => {
    e.preventDefault();
    if (!newSubject.code.trim() || !newSubject.name.trim()) return;

    const found = VTU_GRADE_OPTIONS.find(g => g.letter === newSubject.grade);
    const gp = found ? found.points : 9;

    onAddSubject(activeSemNumber, {
      ...newSubject,
      code: newSubject.code.trim().toUpperCase(),
      name: newSubject.name.trim(),
      credits: Number(newSubject.credits) || 3,
      totalMarks: (Number(newSubject.cieMarks) || 0) + (Number(newSubject.seeMarks) || 0),
      gradePoints: gp
    });

    setNewSubject({
      code: '',
      name: '',
      credits: 3,
      cieMarks: 40,
      seeMarks: 40,
      grade: 'A+',
      gradePoints: 9
    });
    setShowAddModal(false);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
      
      {/* Semester Switcher Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {semesters.map((sem) => {
          const isActive = sem.semester === activeSemNumber;
          return (
            <button
              key={sem.semester}
              onClick={() => setActiveSemNumber(sem.semester)}
              className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2.5 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 ring-2 ring-blue-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600'
              }`}
            >
              <span>Sem {sem.semester}</span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                  isActive
                    ? 'bg-blue-700 text-blue-100'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                SGPA: {sem.sgpa?.toFixed(2) || '0.00'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Current Semester Summary Card */}
      <div className="glass-card rounded-2xl p-5 mb-6 border border-slate-200/90 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-heading text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
              <span>{currentSem?.semesterLabel || `Semester ${activeSemNumber}`} Breakdown</span>
              {studentName && (
                <span className="text-xs sm:text-sm font-normal text-slate-500 dark:text-slate-400 font-sans">
                  — <span className="font-semibold text-blue-600 dark:text-blue-400">{studentName}</span>
                  {usn ? ` (${usn})` : ''}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Formula: SGPA = Σ(Credits × Grade Points) / Σ(Credits)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="text-right">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Semester SGPA:</span>
            <div className="font-heading text-2xl font-black text-blue-600 dark:text-blue-400 font-mono">
              {currentSem?.sgpa?.toFixed(2) || '0.00'}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Semester Credits:</span>
            <div className="font-heading text-2xl font-bold text-slate-900 dark:text-white font-mono">
              {currentSem?.credits || 0}
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center gap-1.5 border border-blue-200 dark:border-blue-800 transition-colors ml-auto sm:ml-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Subject</span>
          </button>
        </div>
      </div>

      {/* Grade Card Table */}
      <div className="glass-card rounded-2xl shadow-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 dark:bg-slate-900/80 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3.5 px-4 font-mono">Subject Code</th>
                <th className="py-3.5 px-4">Subject Title</th>
                <th className="py-3.5 px-4 text-center">Credits (C)</th>
                <th className="py-3.5 px-3 text-center">CIE (/50)</th>
                <th className="py-3.5 px-3 text-center">SEE (/50)</th>
                <th className="py-3.5 px-3 text-center">Total (/100)</th>
                <th className="py-3.5 px-4 text-center">Grade</th>
                <th className="py-3.5 px-4 text-center">GP</th>
                <th className="py-3.5 px-4 text-center font-mono">Weighted (C×GP)</th>
                <th className="py-3.5 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs sm:text-sm">
              {subjects.map((sub, idx) => {
                const isFail = sub.grade === 'F' || sub.gradePoints === 0;

                return (
                  <tr
                    key={sub.code + idx}
                    className={`hover:bg-slate-50/70 dark:hover:bg-slate-850/50 transition-colors ${
                      isFail ? 'bg-rose-50/40 dark:bg-rose-950/20' : ''
                    }`}
                  >
                    {/* Course Code */}
                    <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      <span>{sub.code}</span>
                    </td>

                    {/* Course Title */}
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200 max-w-xs">
                      {sub.name}
                    </td>

                    {/* Credits Input */}
                    <td className="py-3 px-4 text-center">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        value={sub.credits}
                        onChange={(e) => handleCreditsChange(idx, e.target.value)}
                        className="w-14 text-center py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </td>

                    {/* CIE Internal Marks */}
                    <td className="py-3 px-3 text-center font-mono text-slate-600 dark:text-slate-400">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={sub.cieMarks ?? 0}
                        onChange={(e) => handleMarksChange(idx, 'cieMarks', e.target.value)}
                        className="w-12 text-center py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-800 dark:text-white"
                      />
                    </td>

                    {/* SEE External Marks */}
                    <td className="py-3 px-3 text-center font-mono text-slate-600 dark:text-slate-400">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={sub.seeMarks ?? 0}
                        onChange={(e) => handleMarksChange(idx, 'seeMarks', e.target.value)}
                        className="w-12 text-center py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-800 dark:text-white"
                      />
                    </td>

                    {/* Total Marks */}
                    <td className="py-3 px-3 text-center font-mono font-bold text-slate-800 dark:text-white">
                      {sub.totalMarks ?? ((sub.cieMarks || 0) + (sub.seeMarks || 0))}
                    </td>

                    {/* Grade Selector */}
                    <td className="py-3 px-4 text-center">
                      <select
                        value={sub.grade}
                        onChange={(e) => handleGradeChange(idx, e.target.value)}
                        className={`px-2 py-1 rounded-lg font-bold font-mono text-xs border focus:outline-none focus:ring-2 ${
                          isFail
                            ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300'
                        }`}
                      >
                        {VTU_GRADE_OPTIONS.map((g) => (
                          <option key={g.letter} value={g.letter}>
                            {g.letter} ({g.points} GP)
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Grade Points */}
                    <td className="py-3 px-4 text-center font-mono font-extrabold text-slate-700 dark:text-slate-300">
                      {sub.gradePoints}
                    </td>

                    {/* Weighted Points */}
                    <td className="py-3 px-4 text-center font-mono font-black text-blue-600 dark:text-blue-400">
                      {(sub.credits * sub.gradePoints).toFixed(1)}
                    </td>

                    {/* Action buttons */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onDeleteSubject(activeSemNumber, idx)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                          title="Delete Subject"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table footer info */}
        <div className="p-4 bg-slate-50/70 dark:bg-slate-900/50 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <div className="flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Click any marks or grades above to simulate what-if scenarios in real-time.</span>
          </div>
          <div className="font-mono">
            Σ(Credits) = <strong className="text-slate-800 dark:text-slate-200">{currentSem?.credits || 0}</strong> | Σ(C×GP) ={' '}
            <strong className="text-blue-600 dark:text-blue-400">
              {subjects.reduce((sum, s) => sum + (s.credits * s.gradePoints), 0).toFixed(1)}
            </strong>
          </div>
        </div>
      </div>

      {/* Add Custom Subject Modal */}
      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-8"
          >
            <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white mb-4">
              Add Subject to Semester {activeSemNumber}
            </h3>
            <form onSubmit={handleSaveNewSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Course Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 21CS55"
                  value={newSubject.code}
                  onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm font-semibold uppercase focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Database Management Systems"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Credits
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    step="0.5"
                    required
                    value={newSubject.credits}
                    onChange={(e) => setNewSubject({ ...newSubject, credits: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Expected Grade
                  </label>
                  <select
                    value={newSubject.grade}
                    onChange={(e) => setNewSubject({ ...newSubject, grade: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold"
                  >
                    {VTU_GRADE_OPTIONS.map((g) => (
                      <option key={g.letter} value={g.letter}>
                        {g.letter} ({g.points} GP)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
