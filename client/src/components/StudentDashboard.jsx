import React, { useState } from 'react';
import {
  LayoutDashboard,
  Globe2,
  User,
  Bell,
  BookOpen
  FileSpreadsheet,
  TrendingUp,
  Award,
  AlertTriangle,
  Download,
  LogOut,
  Loader2,
  AlertCircle,
  RefreshCw,
  Menu,
  X
} from 'lucide-react';
import SgpaTrendChart from './SgpaTrendChart';
import StudentProfileView from './StudentProfileView';
import HomeResultPortal from './HomeResultPortal';
import StudySpace from './StudySpace';
import Notifications from './Notifications';
import { exportGradeCardPDF } from '../utils/pdfExport';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'fetch', label: 'Fetch New Results', icon: Globe2 },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'semesters', label: 'Semester Results', icon: FileSpreadsheet },
  { id: 'sgpa', label: 'SGPA Analysis', icon: TrendingUp },
  { id: 'cgpa', label: 'CGPA Analysis', icon: Award },
  { id: 'backlogs', label: 'Backlog Details', icon: AlertTriangle },
  { id: 'reports', label: 'Download Reports', icon: Download }
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'studyspace', label: 'Study Space', icon: BookOpen }
];

export default function StudentDashboard({
  currentUser,
  profile,
  academicData,
  loading,
  error,
  onRetry,
  onSaveResult,
  onLogout,
  onNavigatePage
}) {
  const [sidebarSection, setSidebarSection] = useState('overview');
  const [selectedSemester, setSelectedSemester] = useState(1);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const semesters = academicData?.semesters || [];
  const hasResults = semesters.length > 0;
  const cgpa = Number(academicData?.cgpa || 0);
  const latestSgpa = Number(academicData?.latestSgpa || 0);
  const totalSemesters = academicData?.totalSemesters || 0;
  const totalBacklogs = academicData?.totalBacklogs || 0;
  const averageSgpa = totalSemesters > 0
    ? Number((semesters.reduce((sum, s) => sum + (s.sgpa || 0), 0) / totalSemesters).toFixed(2))
    : 0;

  const activeSemObj = semesters.find((s) => s.semester === selectedSemester)
    || semesters[semesters.length - 1]
    || null;

  const backlogList = semesters.flatMap((sem) =>
    (sem.subjects || [])
      .filter((sub) => !sub.passed)
      .map((sub) => ({ ...sub, semester: sem.semester }))
  );

  const handleDownloadFullReport = () => {
    if (!hasResults) return;
    exportGradeCardPDF({
      usn: profile?.usn || 'N/A',
      studentName: profile?.studentName || 'VTU Student',
      branchName: profile?.branchName || 'Engineering',
      branchCode: profile?.branchCode || '',
      collegeName: 'VTU Affiliated Institution',
      scheme: profile?.schemeYear || '2021',
      cgpa,
      percentageVTU: academicData?.percentageVTU || 0,
      totalCredits: academicData?.totalCredits || 0,
      classification: academicData?.classification || 'Pass Class',
      semesters: semesters.map((s) => ({
        semester: s.semester,
        semesterLabel: s.semesterName || `Semester ${s.semester}`,
        sgpa: s.sgpa,
        credits: s.credits,
        subjects: (s.subjects || []).map((sub) => ({
          code: sub.code,
          name: sub.name,
          credits: sub.credits,
          cieMarks: sub.internalMarks,
          seeMarks: sub.externalMarks,
          totalMarks: sub.totalMarks,
          grade: sub.grade,
          gradePoints: sub.gradePoints,
          weightedPoints: sub.weightedPoints
        }))
      }))
    });
  };

  const handleDownloadSemesterReport = (sem) => {
    if (!sem) return;
    exportGradeCardPDF({
      usn: profile?.usn || 'N/A',
      studentName: profile?.studentName || 'VTU Student',
      branchName: profile?.branchName || 'Engineering',
      branchCode: profile?.branchCode || '',
      collegeName: 'VTU Affiliated Institution',
      scheme: profile?.schemeYear || '2021',
      cgpa: sem.sgpa,
      percentageVTU: sem.sgpa >= 0.75 ? Number(((sem.sgpa - 0.75) * 10).toFixed(2)) : 0,
      totalCredits: sem.credits,
      classification: sem.resultStatus,
      semesters: [
        {
          semester: sem.semester,
          semesterLabel: sem.semesterName || `Semester ${sem.semester}`,
          sgpa: sem.sgpa,
          credits: sem.credits,
          subjects: (sem.subjects || []).map((sub) => ({
            code: sub.code,
            name: sub.name,
            credits: sub.credits,
            cieMarks: sub.internalMarks,
            seeMarks: sub.externalMarks,
            totalMarks: sub.totalMarks,
            grade: sub.grade,
            gradePoints: sub.gradePoints,
            weightedPoints: sub.weightedPoints
          }))
        }
      ]
    });
  };

  const handleSelectSidebar = (id) => {
    setSidebarSection(id);
    setMobileSidebarOpen(false);
    if (id === 'semesters' && semesters.length > 0 && !semesters.some((s) => s.semester === selectedSemester)) {
      setSelectedSemester(semesters[semesters.length - 1].semester);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="vtu-card p-10 text-center flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#003366] animate-spin" />
          <p className="text-sm font-semibold text-[#003366]">Loading Student Academic Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Dashboard Welcome Header */}
      <div className="vtu-card mb-6 overflow-hidden">
        <div className="bg-[#003366] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-base sm:text-lg font-bold uppercase tracking-wide"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              WELCOME, {(profile?.studentName || 'STUDENT').toUpperCase()}
            </h2>
            <p className="text-[11px] text-[#ffdd57] font-semibold">
              VTU Private Student Academic Dashboard
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRetry}
              className="px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/30 rounded-[2px] flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="lg:hidden px-3 py-1.5 text-xs font-semibold bg-[#ffdd57] text-[#002244] rounded-[2px] flex items-center gap-1 cursor-pointer"
            >
              {mobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Student Particulars Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-4 bg-[#f8f9fa] text-xs border-t border-[#ced4da]">
          <div>
            <span className="text-[#6c757d] uppercase font-semibold block">Student Name</span>
            <span className="font-bold text-[#212529]">{profile?.studentName || 'Student'}</span>
          </div>
          <div>
            <span className="text-[#6c757d] uppercase font-semibold block">USN</span>
            <span className="font-mono font-bold text-[#003366]">{profile?.usn || 'Not Set'}</span>
          </div>
          <div>
            <span className="text-[#6c757d] uppercase font-semibold block">Department</span>
            <span className="font-semibold text-[#212529]">{profile?.branchName || 'Engineering'}</span>
          </div>
          <div>
            <span className="text-[#6c757d] uppercase font-semibold block">College</span>
            <span className="font-semibold text-[#212529]">
              {profile?.usn?.startsWith('4MW') ? 'SMVITM, Bantakal (4MW)' : 'VTU Affiliated College'}
            </span>
          </div>
          <div>
            <span className="text-[#6c757d] uppercase font-semibold block">Current Semester</span>
            <span className="font-mono font-bold text-[#003366]">
              {hasResults ? `Semester ${semesters[semesters.length - 1].semester}` : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-3 bg-[#f8d7da] border border-[#f5c6cb] text-[#721c24] rounded-[2px] text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={onRetry} className="underline font-bold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Main Sidebar + Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start">
        {/* University Dashboard Sidebar */}
        <aside className={`${mobileSidebarOpen ? 'block' : 'hidden'} lg:block vtu-card overflow-hidden`}>
          <div className="vtu-card-header">Student Navigation</div>
          <nav className="divide-y divide-[#dee2e6]" aria-label="Dashboard Sidebar">
            {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = sidebarSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectSidebar(id)}
                  className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#003366] text-white'
                      : 'bg-white text-[#333333] hover:bg-[#e8f1f8] hover:text-[#003366]'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={onLogout}
              className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-2.5 text-[#dc3545] bg-white hover:bg-[#f8d7da] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Workspace Panel */}
        <div className="min-w-0 space-y-6">
          {sidebarSection === 'fetch' ? (
            <HomeResultPortal
              currentUser={currentUser}
              onSaveResult={onSaveResult}
              onNavigatePage={onNavigatePage}
              focusFetch
            />
          ) : sidebarSection === 'profile' ? (
            <StudentProfileView
              profile={profile}
              academicData={academicData}
              onProfileUpdated={onRetry}
            />
          ) : sidebarSection === 'semesters' ? (
            <div className="vtu-card overflow-hidden">
              <div className="vtu-card-header flex flex-wrap items-center justify-between gap-2">
                <span>Semester-Wise Examination Results</span>
                {activeSemObj && (
                  <button
                    type="button"
                    onClick={() => handleDownloadSemesterReport(activeSemObj)}
                    className="px-2.5 py-1 bg-[#003366] text-white text-[11px] font-bold rounded-[2px] flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download Semester PDF</span>
                  </button>
                )}
              </div>

              <div className="p-4 sm:p-6 space-y-4">
                {/* Semester 1 to 8 Selection */}
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((semNum) => {
                    const exists = semesters.find((s) => s.semester === semNum);
                    const isSelected = (activeSemObj?.semester || selectedSemester) === semNum;
                    return (
                      <button
                        key={semNum}
                        type="button"
                        onClick={() => setSelectedSemester(semNum)}
                        className={`px-3 py-1.5 text-xs font-bold border rounded-[2px] cursor-pointer ${
                          isSelected
                            ? 'bg-[#003366] text-white border-[#002244]'
                            : exists
                              ? 'bg-[#e8f1f8] text-[#003366] border-[#b8d4ea] hover:bg-[#d8e8f5]'
                              : 'bg-[#f8f9fa] text-[#6c757d] border-[#dee2e6]'
                        }`}
                      >
                        Semester {semNum} {exists ? `(${exists.sgpa.toFixed(2)})` : ''}
                      </button>
                    );
                  })}
                </div>

                {!activeSemObj || activeSemObj.semester !== selectedSemester && !semesters.some((s) => s.semester === selectedSemester) ? (
                  <div className="p-6 bg-[#f8f9fa] border border-[#dee2e6] text-center text-xs text-[#6c757d]">
                    No results recorded for Semester {selectedSemester}. Use{' '}
                    <button
                      type="button"
                      onClick={() => setSidebarSection('fetch')}
                      className="text-[#003366] font-bold underline cursor-pointer"
                    >
                      Fetch New Results
                    </button>{' '}
                    to retrieve and save marks.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f8f9fa] border border-[#dee2e6] p-3 text-xs">
                      <div>
                        <span className="text-[#6c757d] block font-semibold">Semester SGPA</span>
                        <span className="font-mono font-bold text-base text-[#003366]">{activeSemObj.sgpa.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-[#6c757d] block font-semibold">Total Credits</span>
                        <span className="font-mono font-bold text-base">{activeSemObj.credits}</span>
                      </div>
                      <div>
                        <span className="text-[#6c757d] block font-semibold">Result Status</span>
                        <span className={`font-bold text-base ${activeSemObj.resultStatus === 'Pass' ? 'text-[#198754]' : 'text-[#dc3545]'}`}>
                          {activeSemObj.resultStatus}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#6c757d] block font-semibold">Backlogs</span>
                        <span className="font-mono font-bold text-base text-[#dc3545]">{activeSemObj.failedSubjects}</span>
                      </div>
                    </div>

                    <div className="overflow-x-auto border border-[#ced4da]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-[#003366] text-white">
                          <tr>
                            <th className="py-2.5 px-3">Subject Code</th>
                            <th className="py-2.5 px-3">Subject Name</th>
                            <th className="py-2.5 px-2 text-center">Credits</th>
                            <th className="py-2.5 px-2 text-center">Marks</th>
                            <th className="py-2.5 px-2 text-center">Grade</th>
                            <th className="py-2.5 px-2 text-center">Grade Point</th>
                            <th className="py-2.5 px-3 text-center">Result</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#dee2e6]">
                          {(activeSemObj.subjects || []).map((sub, i) => (
                            <tr key={`${sub.code}-${i}`} className={!sub.passed ? 'bg-[#f8d7da]/40' : i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9fa]'}>
                              <td className="py-2 px-3 font-mono font-bold text-[#003366]">{sub.code}</td>
                              <td className="py-2 px-3 font-medium">{sub.name}</td>
                              <td className="py-2 px-2 text-center font-mono">{sub.credits}</td>
                              <td className="py-2 px-2 text-center font-mono font-bold">{sub.totalMarks}</td>
                              <td className="py-2 px-2 text-center font-bold">{sub.grade}</td>
                              <td className="py-2 px-2 text-center font-mono">{sub.gradePoints}</td>
                              <td className={`py-2 px-3 text-center font-bold ${sub.passed ? 'text-[#198754]' : 'text-[#dc3545]'}`}>
                                {sub.statusLabel}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : sidebarSection === 'sgpa' ? (
            <div className="space-y-6">
              <SgpaTrendChart semesters={semesters} cgpa={cgpa} />
              <div className="vtu-card overflow-hidden">
                <div className="vtu-card-header">Semester-Wise SGPA Comparison</div>
                <div className="p-4 overflow-x-auto">
                  {semesters.length === 0 ? (
                    <p className="text-xs text-[#6c757d]">No semester results available yet.</p>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs border border-[#ced4da]">
                      <thead className="bg-[#e9ecef]">
                        <tr>
                          <th className="py-2 px-3">Semester</th>
                          <th className="py-2 px-3 text-center">Credits</th>
                          <th className="py-2 px-3 text-center">Total Marks</th>
                          <th className="py-2 px-3 text-center">SGPA</th>
                          <th className="py-2 px-3 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#dee2e6]">
                        {semesters.map((s) => (
                          <tr key={s.semester}>
                            <td className="py-2 px-3 font-semibold">Semester {s.semester}</td>
                            <td className="py-2 px-3 text-center font-mono">{s.credits}</td>
                            <td className="py-2 px-3 text-center font-mono">{s.totalMarksObtained}</td>
                            <td className="py-2 px-3 text-center font-mono font-bold text-[#003366]">{s.sgpa.toFixed(2)}</td>
                            <td className={`py-2 px-3 text-center font-bold ${s.resultStatus === 'Pass' ? 'text-[#198754]' : 'text-[#dc3545]'}`}>
                              {s.resultStatus}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          ) : sidebarSection === 'cgpa' ? (
            <div className="vtu-card overflow-hidden">
              <div className="vtu-card-header">Cumulative Grade Point Average (CGPA) Analysis</div>
              <div className="p-4 sm:p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 border border-[#ced4da] bg-[#f8f9fa]">
                    <span className="text-[#6c757d] uppercase font-bold block">Credit-Weighted CGPA</span>
                    <span className="font-mono font-bold text-2xl text-[#003366]">{cgpa.toFixed(2)} / 10.00</span>
                  </div>
                  <div className="p-4 border border-[#ced4da] bg-[#f8f9fa]">
                    <span className="text-[#6c757d] uppercase font-bold block">Average SGPA</span>
                    <span className="font-mono font-bold text-2xl text-[#003366]">{averageSgpa.toFixed(2)}</span>
                  </div>
                  <div className="p-4 border border-[#ced4da] bg-[#f8f9fa]">
                    <span className="text-[#6c757d] uppercase font-bold block">VTU Equivalent %</span>
                    <span className="font-mono font-bold text-2xl text-[#003366]">
                      {Number(academicData?.percentageVTU || 0).toFixed(2)}%
                    </span>
                  </div>
                </div>
                <p className="text-[#495057]">
                  <strong>Classification:</strong> {academicData?.classification || 'N/A'} &nbsp;|&nbsp;
                  <strong>Total Completed Credits:</strong> {academicData?.totalCredits || 0}
                </p>
              </div>
            </div>
          ) : sidebarSection === 'backlogs' ? (
            <div className="vtu-card overflow-hidden">
              <div className="vtu-card-header">Backlog Details Summary</div>
              <div className="p-4 sm:p-6">
                {backlogList.length === 0 ? (
                  <p className="text-xs text-[#198754] font-semibold">
                    No active backlogs recorded across your completed semesters.
                  </p>
                ) : (
                  <div className="overflow-x-auto border border-[#ced4da]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[#003366] text-white">
                        <tr>
                          <th className="py-2 px-3">Semester</th>
                          <th className="py-2 px-3">Subject Code</th>
                          <th className="py-2 px-3">Subject Name</th>
                          <th className="py-2 px-3 text-center">Credits</th>
                          <th className="py-2 px-3 text-center">Marks</th>
                          <th className="py-2 px-3 text-center">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#dee2e6]">
                        {backlogList.map((b, i) => (
                          <tr key={`${b.code}-${i}`} className="bg-[#f8d7da]/30">
                            <td className="py-2 px-3">Sem {b.semester}</td>
                            <td className="py-2 px-3 font-mono font-bold text-[#003366]">{b.code}</td>
                            <td className="py-2 px-3">{b.name}</td>
                            <td className="py-2 px-3 text-center font-mono">{b.credits}</td>
                            <td className="py-2 px-3 text-center font-mono">{b.totalMarks}</td>
                            <td className="py-2 px-3 text-center font-bold text-[#dc3545]">{b.grade}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : sidebarSection === 'reports' ? (
            <div className="vtu-card overflow-hidden">
              <div className="vtu-card-header">Download Official Academic Reports (PDF)</div>
              <div className="p-4 sm:p-6 space-y-4 text-xs">
                <p className="text-[#495057]">
                  Generate and download a formatted VTU Academic Grade Card PDF containing your saved semester-wise marks, SGPA, and overall CGPA.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadFullReport}
                    disabled={!hasResults}
                    className="vtu-btn-primary flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Complete Academic Transcript (PDF)</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
     ) : sidebarSection === 'notifications' ? (
    <Notifications />
) : sidebarSection === 'studyspace' ? (
    <StudySpace />
) : (
            /* Default Dashboard Overview */
            <>
              {/* 4 Academic Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="vtu-card p-4 border-l-4 border-l-[#003366]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6c757d]">OVERALL CGPA</span>
                  <div className="font-mono text-3xl font-bold text-[#003366] mt-1">
                    {hasResults ? cgpa.toFixed(2) : '0.00'}
                  </div>
                  <p className="text-[11px] text-[#6c757d] mt-1">
                    {hasResults ? `${academicData.percentageVTU?.toFixed(2)}% VTU Equiv.` : 'No saved results'}
                  </p>
                </div>

                <div className="vtu-card p-4 border-l-4 border-l-[#0d6efd]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6c757d]">LATEST SGPA</span>
                  <div className="font-mono text-3xl font-bold text-[#212529] mt-1">
                    {hasResults ? latestSgpa.toFixed(2) : '0.00'}
                  </div>
                  <p className="text-[11px] text-[#6c757d] mt-1">
                    {hasResults ? `Semester ${semesters[semesters.length - 1].semester}` : 'Awaiting results'}
                  </p>
                </div>

                <div className="vtu-card p-4 border-l-4 border-l-[#e69500]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6c757d]">TOTAL SEMESTERS</span>
                  <div className="font-mono text-3xl font-bold text-[#212529] mt-1">{totalSemesters}</div>
                  <p className="text-[11px] text-[#6c757d] mt-1">
                    {academicData?.totalCredits || 0} Total Credits
                  </p>
                </div>

                <div className="vtu-card p-4 border-l-4 border-l-[#dc3545]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6c757d]">TOTAL BACKLOGS</span>
                  <div className={`font-mono text-3xl font-bold mt-1 ${totalBacklogs > 0 ? 'text-[#dc3545]' : 'text-[#198754]'}`}>
                    {totalBacklogs}
                  </div>
                  <p className="text-[11px] text-[#6c757d] mt-1">
                    {totalBacklogs === 0 ? 'All Clear' : 'Active Backlogs'}
                  </p>
                </div>
              </div>

              {/* Performance Chart */}
              <SgpaTrendChart semesters={semesters} cgpa={cgpa} />

              {/* Quick Semester List */}
              <div className="vtu-card overflow-hidden">
                <div className="vtu-card-header flex flex-wrap items-center justify-between gap-2">
                  <span>Semester-Wise Summary</span>
                  <button
                    type="button"
                    onClick={() => setSidebarSection('fetch')}
                    className="px-2.5 py-1 bg-[#003366] text-white text-[11px] font-bold rounded-[2px] cursor-pointer"
                  >
                    + Fetch New Results
                  </button>
                </div>
                <div className="p-4">
                  {!hasResults ? (
                    <p className="text-xs text-[#6c757d]">
                      No semester results saved yet. Click <strong>Fetch New Results</strong> to retrieve your VTU marks card.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {semesters.map((sem) => (
                        <button
                          key={sem.semester}
                          type="button"
                          onClick={() => {
                            setSelectedSemester(sem.semester);
                            setSidebarSection('semesters');
                          }}
                          className="text-left p-3.5 border border-[#ced4da] bg-[#f8f9fa] hover:border-[#003366] hover:bg-[#e8f1f8]/50 rounded-[2px] cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#003366]">Semester {sem.semester}</span>
                            <span className={`text-[11px] font-bold ${sem.resultStatus === 'Pass' ? 'text-[#198754]' : 'text-[#dc3545]'}`}>
                              {sem.resultStatus}
                            </span>
                          </div>
                          <div className="font-mono text-xl font-bold text-[#212529] mt-1">
                            SGPA: {sem.sgpa.toFixed(2)}
                          </div>
                          <div className="text-[11px] text-[#6c757d] mt-1">
                            Credits: {sem.credits} · Subjects: {sem.totalSubjects}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
