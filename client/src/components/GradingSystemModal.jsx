import React from 'react';
import { X, BookOpen, Check, Award, Calculator, Info } from 'lucide-react';

export default function GradingSystemModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-card rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative my-8"
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white">
              VTU CBCS Grading Regulations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Official Choice Based Credit System (CBCS) grading rules
            </p>
          </div>
        </div>

        <div className="space-y-6 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          
          {/* Formulas Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
            <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Official VTU CBCS Formulas
            </h3>
            <div className="space-y-2.5 font-mono text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 font-sans font-semibold block text-[11px]">1. SGPA (Semester Grade Point Average):</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">SGPA = Σ(Credits × Grade Points) / Σ(Total Semester Credits)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 font-sans font-semibold block text-[11px]">2. CGPA (Cumulative Grade Point Average):</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">CGPA = Σ(Semester Credits × SGPA) / Σ(Total Program Credits)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 font-sans font-semibold block text-[11px]">3. Percentage Equivalent (VTU Official Notification):</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">Percentage (%) = [CGPA - 0.75] × 10</span>
                <span className="text-[10px] text-slate-400 block font-sans mt-0.5">*(Classical AICTE alternative is CGPA × 9.5)*</span>
              </div>
            </div>
          </div>

          {/* Grade Scales Table */}
          <div>
            <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-2.5">
              VTU 2021 & 2022 Scheme Letter Grades
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-center text-xs">
                <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Grade</th>
                    <th className="py-2.5 px-3">Grade Point</th>
                    <th className="py-2.5 px-3">Marks Range</th>
                    <th className="py-2.5 px-3">Performance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                  <tr><td className="py-2 font-bold text-blue-600">O</td><td>10</td><td>90 – 100</td><td className="font-sans">Outstanding</td></tr>
                  <tr><td className="py-2 font-bold text-blue-600">A+</td><td>9</td><td>80 – 89</td><td className="font-sans">Excellent</td></tr>
                  <tr><td className="py-2 font-bold text-blue-600">A</td><td>8</td><td>70 – 79</td><td className="font-sans">Very Good</td></tr>
                  <tr><td className="py-2 font-bold text-blue-600">B+</td><td>7</td><td>60 – 69</td><td className="font-sans">Good</td></tr>
                  <tr><td className="py-2 font-bold text-blue-600">B</td><td>6</td><td>55 – 59</td><td className="font-sans">Above Average</td></tr>
                  <tr><td className="py-2 font-bold text-blue-600">C</td><td>5</td><td>50 – 54</td><td className="font-sans">Average</td></tr>
                  <tr><td className="py-2 font-bold text-blue-600">P</td><td>4</td><td>40 – 49</td><td className="font-sans">Pass</td></tr>
                  <tr className="bg-rose-50/50 dark:bg-rose-950/20"><td className="py-2 font-bold text-rose-600">F</td><td>0</td><td>&lt; 40</td><td className="font-sans text-rose-600 font-semibold">Fail</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Award Classes */}
          <div>
            <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-2.5">
              Degree Classification Rules
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 block">First Class with Distinction</span>
                <span className="text-xs text-slate-500">CGPA ≥ 7.75 without any active backlogs</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-blue-600 dark:text-blue-400 block">First Class</span>
                <span className="text-xs text-slate-500">6.75 ≤ CGPA &lt; 7.75</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-amber-600 dark:text-amber-400 block">Second Class</span>
                <span className="text-xs text-slate-500">5.75 ≤ CGPA &lt; 6.75</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-slate-600 dark:text-slate-300 block">Pass Class</span>
                <span className="text-xs text-slate-500">4.00 ≤ CGPA &lt; 5.75</span>
              </div>
            </div>
          </div>

        </div>

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors"
          >
            Understood
          </button>
        </div>

      </div>
    </div>
  );
}
