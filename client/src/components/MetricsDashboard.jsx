import React, { useState, useEffect } from 'react';
import {
  Award,
  FileDown,
  CheckCircle,
  AlertTriangle,
  Building,
  GraduationCap,
  Sparkles,
  Info,
  Layers,
  ChevronRight,
  Calculator,
  Edit3,
  Check,
  X,
  Search,
  ArrowRight,
  TrendingUp,
  BarChart3,
  Globe
} from 'lucide-react';
import { exportGradeCardPDF } from '../utils/pdfExport';

export default function MetricsDashboard({
  studentData,
  activeSemNumber = 1,
  onOpenPlanner,
  onRecalculate,
  onUpdateStudentName,
  onChangeUSN,
  onOpenWebScraper
}) {
  const [useAICTEFormula, setUseAICTEFormula] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(studentData?.studentName || '');

  useEffect(() => {
    if (studentData?.studentName) {
      setEditedName(studentData.studentName);
    }
  }, [studentData?.studentName]);

  if (!studentData) return null;

  const getInitials = (name) => {
    if (!name) return 'VT';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length > 1) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  const handleSaveName = (e) => {
    e?.preventDefault();
    if (editedName.trim() && onUpdateStudentName) {
      onUpdateStudentName(editedName.trim());
    }
    setIsEditingName(false);
  };

  const cgpa = Number(studentData.cgpa || 0);
  const percentageVTU = Number(studentData.percentageVTU || 0);
  const percentageAICTE = Number(studentData.percentageAICTE || 0);
  const displayPercentage = useAICTEFormula ? percentageAICTE : percentageVTU;

  // Grade color scheme
  let badgeColor = 'bg-blue-600 text-white';
  if (cgpa >= 9.0) badgeColor = 'bg-emerald-600 text-white';
  else if (cgpa >= 7.75) badgeColor = 'bg-blue-600 text-white';
  else if (cgpa >= 6.75) badgeColor = 'bg-cyan-600 text-white';
  else if (cgpa >= 5.75) badgeColor = 'bg-amber-600 text-white';
  else badgeColor = 'bg-rose-600 text-white';

  const handleDownloadPDF = () => {
    setDownloadingPdf(true);
    try {
      exportGradeCardPDF(studentData);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setTimeout(() => setDownloadingPdf(false), 800);
    }
  };

  // Find active semester SGPA
  const currentSem = (studentData.semesters || []).find(s => s.semester === activeSemNumber) || studentData.semesters?.[0];
  const activeSgpa = currentSem ? Number(currentSem.sgpa?.toFixed(2) || 0) : cgpa;

  // Compute Total Number of Grades if not already present
  const gradeCounts = studentData.gradeCounts || {
    'O': 0, 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C': 0, 'P': 0, 'F': 0
  };

  if (!studentData.gradeCounts) {
    (studentData.semesters || []).forEach(sem => {
      (sem.subjects || []).forEach(sub => {
        const g = sub.grade ? sub.grade.toUpperCase() : 'P';
        if (gradeCounts[g] !== undefined) {
          gradeCounts[g]++;
        } else {
          gradeCounts['P'] = (gradeCounts['P'] || 0) + 1;
        }
      });
    });
  }

  const totalSubjectsCount = Object.values(gradeCounts).reduce((a, b) => a + b, 0);

  // Active backlogs list
  const backlogSubjects = studentData.backlogSubjects || [];
  const totalBacklogs = studentData.totalBacklogs || 0;

  // Grade color badges config
  const GRADE_CONFIG = [
    { grade: 'O', label: 'Outstanding (10 GP)', color: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 dark:bg-emerald-950/60', border: 'border-emerald-200 dark:border-emerald-800' },
    { grade: 'A+', label: 'Excellent (9 GP)', color: 'bg-blue-500', text: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-50 dark:bg-blue-950/60', border: 'border-blue-200 dark:border-blue-800' },
    { grade: 'A', label: 'Very Good (8 GP)', color: 'bg-indigo-500', text: 'text-indigo-700 dark:text-indigo-300', bg: 'bg-indigo-50 dark:bg-indigo-950/60', border: 'border-indigo-200 dark:border-indigo-800' },
    { grade: 'B+', label: 'Good (7 GP)', color: 'bg-cyan-500', text: 'text-cyan-700 dark:text-cyan-300', bg: 'bg-cyan-50 dark:bg-cyan-950/60', border: 'border-cyan-200 dark:border-cyan-800' },
    { grade: 'B', label: 'Above Average (6 GP)', color: 'bg-teal-500', text: 'text-teal-700 dark:text-teal-300', bg: 'bg-teal-50 dark:bg-teal-950/60', border: 'border-teal-200 dark:border-teal-800' },
    { grade: 'C', label: 'Average (5 GP)', color: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-50 dark:bg-amber-950/60', border: 'border-amber-200 dark:border-amber-800' },
    { grade: 'P', label: 'Pass (4 GP)', color: 'bg-orange-500', text: 'text-orange-700 dark:text-orange-300', bg: 'bg-orange-50 dark:bg-orange-950/60', border: 'border-orange-200 dark:border-orange-800' },
    { grade: 'F', label: 'Fail / Backlog (0 GP)', color: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300', bg: 'bg-rose-50 dark:bg-rose-950/60', border: 'border-rose-200 dark:border-rose-800' },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 animate-fade-in">
      
      {/* Student Academic Identity Card */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 mb-6 shadow-md border border-slate-200/90 dark:border-slate-800/90 relative overflow-hidden">
        
        {/* Top bar with back to search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            {/* Student Avatar with Initials */}
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-900 text-amber-300 flex items-center justify-center font-heading font-extrabold text-lg shadow-md flex-shrink-0 tracking-wider">
              {getInitials(studentData.studentName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Student:
                </span>
                {isEditingName ? (
                  <form onSubmit={handleSaveName} className="inline-flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="px-2.5 py-0.5 text-base sm:text-lg font-bold rounded-lg border-2 border-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="p-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                      title="Save student name"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditedName(studentData.studentName || '');
                        setIsEditingName(false);
                      }}
                      className="p-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 transition-colors"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <div className="inline-flex items-center gap-1.5 group">
                    <h2
                      onClick={() => {
                        setEditedName(studentData.studentName || '');
                        setIsEditingName(true);
                      }}
                      className="font-heading text-xl sm:text-2xl font-bold text-slate-900 dark:text-white cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1.5"
                      title="Click to edit student name"
                    >
                      <span>{studentData.studentName || 'VTU Student'}</span>
                      <Edit3 className="w-4 h-4 text-slate-400 group-hover:text-blue-500 opacity-60 group-hover:opacity-100 transition-opacity" />
                    </h2>
                  </div>
                )}

                <span className="font-mono text-xs sm:text-sm px-2.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-850">
                  {studentData.usn}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                  {studentData.scheme || '2021'} Scheme
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <span>{studentData.collegeName || 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi'}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                    VTU: 4MW
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  {studentData.branchName || 'Engineering'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
            {onOpenWebScraper && (
              <button
                onClick={() => onOpenWebScraper(studentData.usn)}
                className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all active:scale-95"
                title="Fetch official marks card from VTU Examination Results Portal"
              >
                <Search className="w-4 h-4" />
                <span>Fetch Results</span>
              </button>
            )}

            {onChangeUSN && (
              <button
                onClick={onChangeUSN}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm flex items-center gap-1.5 border border-slate-300 dark:border-slate-700 transition-all"
                title="Enter another USN or Roll Number"
              >
                <Search className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Search Another USN</span>
              </button>
            )}

            <button
              onClick={handleDownloadPDF}
              disabled={downloadingPdf}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <FileDown className="w-4 h-4 text-amber-400 dark:text-amber-600" />
              <span>{downloadingPdf ? 'Exporting...' : 'Download Grade Card PDF'}</span>
            </button>

            <button
              onClick={onOpenPlanner}
              className="px-3.5 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5 border border-blue-200 dark:border-blue-800 transition-colors"
            >
              <Calculator className="w-4 h-4" />
              <span>Target Planner</span>
            </button>
          </div>
        </div>

        {/* Data Source Notice */}
        {studentData.sourceNotice && (
          <div className="mt-3.5 pt-3 border-t border-slate-200/60 dark:border-slate-850 flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              {studentData.dataSource === 'vtu_live_portal' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified: Scraped from results.vtu.ac.in</span>
                </span>
              ) : (
                <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
              )}
              <span>{studentData.sourceNotice}</span>
            </div>
            <span className="text-slate-400 font-medium">SMVITM Bantakal, Udupi (4MW)</span>
          </div>
        )}
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
        
        {/* Metric 1: Overall CGPA */}
        <div className="glass-card rounded-2xl p-5 shadow-lg border border-slate-200/80 dark:border-slate-800 relative overflow-hidden group hover:border-blue-400 dark:hover:border-blue-600 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              Cumulative CGPA
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
              CBCS CGPA
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading font-black text-4xl sm:text-5xl text-slate-900 dark:text-white tracking-tight">
              {cgpa.toFixed(2)}
            </span>
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
              / 10.00
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (cgpa / 10) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Across {studentData.semesters?.length || 0} evaluated semester(s)
          </p>
        </div>

        {/* Metric 2: Active Semester SGPA */}
        <div className="glass-card rounded-2xl p-5 shadow-lg border border-slate-200/80 dark:border-slate-800 relative overflow-hidden hover:border-blue-400 dark:hover:border-blue-600 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              Semester {currentSem?.semester || activeSemNumber} SGPA
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
              Semester GPA
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading font-black text-4xl sm:text-5xl text-indigo-600 dark:text-indigo-400 tracking-tight">
              {activeSgpa.toFixed(2)}
            </span>
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
              / 10.00
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (activeSgpa / 10) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {currentSem?.subjects?.length || 0} registered courses in this semester
          </p>
        </div>

        {/* Metric 3: Converted Percentage */}
        <div className="glass-card rounded-2xl p-5 shadow-lg border border-slate-200/80 dark:border-slate-800 relative overflow-hidden hover:border-blue-400 dark:hover:border-blue-600 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              Equivalent Marks %
            </span>
            <button
              onClick={() => setUseAICTEFormula(!useAICTEFormula)}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
              title="Click to toggle between VTU and AICTE conversion formula"
            >
              {useAICTEFormula ? 'Formula: × 9.5' : 'Formula: [CGPA-0.75]×10'}
            </button>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-heading font-black text-4xl sm:text-5xl text-emerald-600 dark:text-emerald-400 tracking-tight">
              {displayPercentage.toFixed(2)}
            </span>
            <span className="text-xl font-bold text-emerald-600/70 dark:text-emerald-400/70">
              %
            </span>
          </div>
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {useAICTEFormula ? (
              <span>Calculated using AICTE standard formula</span>
            ) : (
              <span>Official VTU Notification: <strong className="text-slate-700 dark:text-slate-300">[CGPA - 0.75] × 10</strong></span>
            )}
          </div>
        </div>

        {/* Metric 4: Academic Performance Standing */}
        <div className="glass-card rounded-2xl p-5 shadow-lg border border-slate-200/80 dark:border-slate-800 relative overflow-hidden hover:border-blue-400 dark:hover:border-blue-600 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              Academic Standing
            </span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-3">
            <div className="text-base sm:text-lg font-bold font-heading text-slate-900 dark:text-white leading-tight">
              {studentData.classification || 'Pass Class'}
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold">
              {totalBacklogs > 0 ? (
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {totalBacklogs} Active Backlog(s)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle className="w-3.5 h-3.5" />
                  All Cleared (0 Backlogs)
                </span>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Row 2: Total Number of Grades Distribution & Backlogs Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Total Number of Grades Distribution (Span 2 cols on desktop) */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5 sm:p-6 shadow-md border border-slate-200/90 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-heading font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                Total Number of Grades Breakdown
              </h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {totalSubjectsCount} Total Courses Evaluated
            </span>
          </div>

          {/* Visual Stacked Distribution Bar */}
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800 mb-5">
            {GRADE_CONFIG.map(cfg => {
              const count = gradeCounts[cfg.grade] || 0;
              if (count === 0 || totalSubjectsCount === 0) return null;
              const pct = (count / totalSubjectsCount) * 100;
              return (
                <div
                  key={cfg.grade}
                  className={`${cfg.color} h-full transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                  title={`${cfg.grade}: ${count} courses (${pct.toFixed(1)}%)`}
                />
              );
            })}
          </div>

          {/* Grade Chips Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {GRADE_CONFIG.map(cfg => {
              const count = gradeCounts[cfg.grade] || 0;
              return (
                <div
                  key={cfg.grade}
                  className={`p-3 rounded-xl border ${cfg.border} ${cfg.bg} flex items-center justify-between transition-transform hover:-translate-y-0.5`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-lg ${cfg.color} text-white font-mono font-extrabold text-xs flex items-center justify-center shadow-sm`}>
                      {cfg.grade}
                    </span>
                    <div>
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        Grade {cfg.grade}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {cfg.label.split(' ')[1]}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono font-black text-lg text-slate-900 dark:text-white">
                    {count}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Backlogs & Degree Credits Summary (1 Col) */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 shadow-md border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-500" />
                <span>Credits & Backlog Audit</span>
              </h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                totalBacklogs === 0
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
              }`}>
                {totalBacklogs === 0 ? '0 Backlogs' : `${totalBacklogs} Active`}
              </span>
            </div>

            {/* Earned Credits vs 160 */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-600 dark:text-slate-300">Degree Credits Earned</span>
                <span className="font-mono text-slate-900 dark:text-white">
                  <strong>{studentData.passedCredits || studentData.totalCredits || 0}</strong> / 160 min
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-blue-600 h-2.5 rounded-full"
                  style={{ width: `${Math.min(100, (((studentData.passedCredits || studentData.totalCredits || 0) / 160) * 100))}%` }}
                />
              </div>
            </div>

            {/* Backlog details */}
            {totalBacklogs === 0 ? (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200 text-xs">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>All Courses Cleared</span>
                </div>
                <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                  Congratulations! Zero backlog subjects detected across all completed semesters. You meet the VTU criteria for degree award with Distinction.
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200 text-xs">
                <div className="flex items-center gap-2 font-bold mb-1 text-rose-800 dark:text-rose-300">
                  <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{totalBacklogs} Active Backlog Course(s)</span>
                </div>
                <p className="text-[11px] text-rose-800/80 dark:text-rose-300/80 mb-2">
                  Courses marked 'F' do not contribute earned credits until cleared.
                </p>
                <div className="space-y-1">
                  {backlogSubjects.map((b, idx) => (
                    <div key={b.code + idx} className="flex items-center justify-between font-mono text-[11px] bg-white/60 dark:bg-slate-900/60 p-1.5 rounded-lg border border-rose-200/60 dark:border-rose-900/60">
                      <span className="font-bold text-rose-700 dark:text-rose-400">{b.code}</span>
                      <span className="truncate max-w-[120px] text-slate-700 dark:text-slate-300">{b.name}</span>
                      <span className="text-slate-500">Sem {b.semester}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Total Weighted Points:</span>
            <strong className="font-mono text-slate-900 dark:text-white">{studentData.totalPoints || 0}</strong>
          </div>
        </div>

      </div>

    </div>
  );
}
