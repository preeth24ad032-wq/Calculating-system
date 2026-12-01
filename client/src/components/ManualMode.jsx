import React, { useState } from 'react';
import { Sparkles, Layers, CheckCircle2, AlertCircle } from 'lucide-react';

const BRANCH_OPTIONS = [
  { code: 'CS', name: 'Computer Science & Engineering' },
  { code: 'IS', name: 'Information Science & Engineering' },
  { code: 'EC', name: 'Electronics & Communication Engineering' },
  { code: 'EE', name: 'Electrical & Electronics Engineering' },
  { code: 'AI', name: 'Artificial Intelligence & Machine Learning' },
  { code: 'ME', name: 'Mechanical Engineering' },
  { code: 'CV', name: 'Civil Engineering' }
];

export default function ManualMode({
  onGenerateManualRecord,
  onExitManualMode,
  error
}) {
  const [studentName, setStudentName] = useState('');
  const [scheme, setScheme] = useState('2021');
  const [branch, setBranch] = useState('CS');
  const [targetSem, setTargetSem] = useState(5);
  const [mode, setMode] = useState('single'); // 'single' for Nth sem only, 'range' for 1 to N
  const [customUSN, setCustomUSN] = useState('');

  const handleGenerate = (e) => {
    e.preventDefault();
    onGenerateManualRecord({
      usn: customUSN.trim().toUpperCase(),
      studentName: studentName.trim(),
      branchCode: branch,
      branchName: BRANCH_OPTIONS.find(b => b.code === branch)?.name || 'Engineering',
      scheme,
      selectedSem: targetSem,
      mode: mode // 'single' = only Nth sem, 'range' = 1 to N
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto my-6 px-4">
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90 dark:border-slate-800">
        <div className="text-center max-w-xl mx-auto mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-3 border border-blue-200/60 dark:border-blue-800/60">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Manual Entry & Semester Simulator
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Select Semester & Branch
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Load a syllabus template, then enter your own marks and grades to calculate SGPA.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-5">
          
          {/* Mode Selector: Single Semester N vs Range (1 to N) */}
          <div className="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-2">
              Result Scope
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`p-3 rounded-xl text-left border transition-all flex items-start gap-2.5 ${
                  mode === 'single'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
                    : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                }`}
              >
                <div className={`mt-0.5 p-1 rounded-full ${mode === 'single' ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-800'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold">Only {targetSem}th Semester (Recommended)</div>
                  <div className={`text-[11px] mt-0.5 ${mode === 'single' ? 'text-blue-100' : 'text-slate-500'}`}>
                    Load only Semester {targetSem} subjects and calculate SGPA
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('range')}
                className={`p-3 rounded-xl text-left border transition-all flex items-start gap-2.5 ${
                  mode === 'range'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
                    : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                }`}
              >
                <div className={`mt-0.5 p-1 rounded-full ${mode === 'range' ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-800'}`}>
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold">All Semesters (1 to {targetSem})</div>
                  <div className={`text-[11px] mt-0.5 ${mode === 'range' ? 'text-blue-100' : 'text-slate-500'}`}>
                    Include all semesters from 1 to {targetSem} for cumulative CGPA
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                VTU CBCS Scheme
              </label>
              <select
                value={scheme}
                onChange={(e) => setScheme(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="2022">2022 Scheme (NEP CBCS)</option>
                <option value="2021">2021 Scheme (CBCS Standard)</option>
                <option value="2018">2018 Scheme (CBCS)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                Engineering Discipline / Branch
              </label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold focus:ring-2 focus:ring-blue-500/20"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.code} - {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
              {mode === 'single' ? 'Target Semester (N-th Sem Only)' : 'Up to Semester (1 to N)'}
            </label>
            <select
              value={targetSem}
              onChange={(e) => setTargetSem(parseInt(e.target.value, 10))}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-blue-500/40 dark:border-blue-500/60 bg-white dark:bg-slate-900 text-sm font-bold text-blue-600 dark:text-blue-400 focus:ring-2 focus:ring-blue-500/20"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s} {mode === 'single' ? '(Only Sem ' + s + ' Result)' : '(Sem 1 to ' + s + ')'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                Student Full Name
              </label>
              <input
                type="text"
                id="manual-student-name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your name (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                Optional USN Label
              </label>
              <input
                type="text"
                value={customUSN}
                onChange={(e) => setCustomUSN(e.target.value.toUpperCase())}
                placeholder="Optional USN"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-semibold uppercase focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExitManualMode}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Back to VTU Results
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>
                {mode === 'single'
                  ? `Load Semester ${targetSem} Only`
                  : `Load Semesters 1 to ${targetSem}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
