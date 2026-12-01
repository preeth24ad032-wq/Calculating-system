import React, { useState } from 'react';
import { Target, X, Sparkles, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';

export default function TargetGpaPlanner({
  isOpen,
  onClose,
  currentCGPA = 8.0,
  completedCredits = 100
}) {
  const [targetCGPA, setTargetCGPA] = useState(8.5);
  const [remainingCredits, setRemainingCredits] = useState(60);

  if (!isOpen) return null;

  const curCGPA = Number(currentCGPA) || 0;
  const compCredits = Number(completedCredits) || 0;
  const remCredits = Number(remainingCredits) || 1;
  const tgtCGPA = Number(targetCGPA) || 0;

  // Formula: Required SGPA = [TargetCGPA*(TotalCredits) - CurrentCGPA*CompletedCredits] / RemainingCredits
  const totalCredits = compCredits + remCredits;
  const neededPoints = tgtCGPA * totalCredits - curCGPA * compCredits;
  const requiredSGPA = remCredits > 0 ? Number((neededPoints / remCredits).toFixed(2)) : 0;

  const isPossible = requiredSGPA <= 10.0 && requiredSGPA >= 0;
  const isAlreadyAchieved = requiredSGPA <= 0;

  let badgeColor = 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
  let statusText = 'Achievable with consistent performance';

  if (!isPossible) {
    badgeColor = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
    statusText = 'Mathematically Not Possible (Exceeds 10.0 SGPA ceiling)';
  } else if (isAlreadyAchieved) {
    badgeColor = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
    statusText = 'Target already secured even with minimum passing marks!';
  } else if (requiredSGPA >= 9.0) {
    badgeColor = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
    statusText = 'High Effort: Requires consistent O / A+ grades (9.0+ SGPA)';
  } else if (requiredSGPA >= 7.5) {
    badgeColor = 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
    statusText = 'Moderate Effort: Requires consistent A / B+ grades';
  } else {
    badgeColor = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
    statusText = 'Easily Achievable with regular study';
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-card rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative my-8"
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-heading font-extrabold text-xl text-slate-900 dark:text-white">
              Target CGPA Planner
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Calculate exact SGPA required in upcoming semesters
            </p>
          </div>
        </div>

        {/* Form Controls */}
        <div className="space-y-4">
          
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-100/70 dark:bg-slate-850/60 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 font-medium">Current CGPA:</span>
              <p className="font-heading font-bold text-base text-slate-900 dark:text-white">
                {curCGPA.toFixed(2)}
              </p>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 font-medium">Completed Credits:</span>
              <p className="font-heading font-bold text-base text-slate-900 dark:text-white">
                {compCredits} Credits
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Desired Target CGPA (out of 10.0)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="4.0"
                max="10.0"
                step="0.05"
                value={targetCGPA}
                onChange={(e) => setTargetCGPA(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <span className="font-mono font-black text-xl text-blue-600 dark:text-blue-400 w-16 text-right">
                {tgtCGPA.toFixed(2)}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Remaining Credits until Graduation
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="160"
                value={remainingCredits}
                onChange={(e) => setRemainingCredits(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm font-semibold focus:ring-2 focus:ring-blue-500/20"
              />
              <span className="text-xs text-slate-500 whitespace-nowrap">
                (≈ {Math.round(remCredits / 20)} Semesters)
              </span>
            </div>
          </div>

          {/* Outcome Card */}
          <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-blue-900 via-blue-950 to-slate-900 text-white shadow-xl relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-blue-300 uppercase tracking-wider">
                  Required Average SGPA
                </span>
                <div className="font-heading font-black text-4xl sm:text-5xl mt-1 tracking-tight text-amber-400">
                  {requiredSGPA > 0 ? requiredSGPA.toFixed(2) : '0.00'}
                  <span className="text-lg font-normal text-slate-400 ml-1.5">/ 10</span>
                </div>
              </div>
              <Sparkles className="w-8 h-8 text-amber-400 opacity-60" />
            </div>

            <div className="mt-3.5 pt-3.5 border-t border-blue-800/60">
              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
                {statusText}
              </span>
            </div>
          </div>

        </div>

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
