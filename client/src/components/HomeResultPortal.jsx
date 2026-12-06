import React, { useState, useEffect, useRef } from 'react';
import { exportGradeCardPDF } from '../utils/pdfExport';

export default function HomeResultPortal({
  currentUser,
  onSaveResult,
  onResultFetched,
  onNavigatePage
}) {
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sessionCode, setSessionCode] = useState('');
  const [usn, setUsn] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaData, setCaptchaData] = useState(null);
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [portalUnavailable, setPortalUnavailable] = useState(false);
  const [fetchedResult, setFetchedResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  // Manual Entry Fallback (shown only if user opens it when VTU portal is unavailable)
  const [showManualFallback, setShowManualFallback] = useState(false);
  const [manualScheme, setManualScheme] = useState('2021');
  const [manualBranch, setManualBranch] = useState('CS');
  const [manualSemester, setManualSemester] = useState(5);
  const [manualSubjects, setManualSubjects] = useState([]);
  const [manualLoading, setManualLoading] = useState(false);
  const [manualResult, setManualResult] = useState(null);

  const captchaReqRef = useRef(0);

const [sessionQueue, setSessionQueue] = useState([]);
const [sessionIndex, setSessionIndex] = useState(0);
const [sessionResults, setSessionResults] = useState([]);
const [isMultiFetching, setIsMultiFetching] = useState(false);
const [checkedSessions, setCheckedSessions] = useState([]);
const [skippedSessions, setSkippedSessions] = useState([]);

  const fetchCaptcha = async (selectedSession) => {
    if (!selectedSession) return;
    const reqId = ++captchaReqRef.current;
    setLoadingCaptcha(true);
    setCaptchaData(null);
    setCaptchaCode('');
    try {
      const res = await fetch(`/api/vtu/captcha?session=${encodeURIComponent(selectedSession)}`);
      const data = await res.json();
      if (reqId !== captchaReqRef.current) return;
      if (!res.ok || !data.success) {
        setPortalUnavailable(true);
        throw new Error(data.error || 'Unable to load Security CAPTCHA from VTU examination portal.');
      }
      setPortalUnavailable(false);
      setCaptchaData(data);
    } catch (err) {
      if (reqId !== captchaReqRef.current) return;
      setPortalUnavailable(true);
      setError(err.message || 'Unable to connect to VTU examination portal. Please try again or use Manual Result Entry.');
    } finally {
      if (reqId === captchaReqRef.current) setLoadingCaptcha(false);
    }
  };

  useEffect(() => {
    let active = true;
    setLoadingSessions(true);
    fetch('/api/vtu/sessions')
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!active) return;
        const list = res?.sessions || [];
        setSessions(list);
        if (list.length > 0) {
          const preferred = list.find((s) => s.code === 'MJ26cbcs')?.code || list[0].code;
          setSessionCode(preferred);
          fetchCaptcha(preferred);
        }
      })
      .catch(() => {
        if (active) {
          setPortalUnavailable(true);
          setError('Unable to retrieve examination sessions from VTU server.');
        }
      })
      .finally(() => {
        if (active) setLoadingSessions(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSessionChange = (e) => {
    const nextCode = e.target.value;
    setSessionCode(nextCode);
    setError(null);
    fetchCaptcha(nextCode);
  };

  const handleReset = () => {
    setUsn('');
    setCaptchaCode('');
    setError(null);
    setSaveMessage(null);
    setFetchedResult(null);
    if (sessionCode) {
      fetchCaptcha(sessionCode);
    }
  };
const handleSubmit = async (e) => {
  e.preventDefault();

  if (submitting) return;

  setError(null);
  setSaveMessage(null);

  const cleanUsn = usn.trim().toUpperCase();

  if (!cleanUsn) {
    setError('Please enter your USN.');
    return;
  }

  if (!/^[1-4][A-Z]{2}[0-9]{2}[A-Z]{2,4}[0-9]{2,3}$/i.test(cleanUsn)) {
    setError('Invalid VTU USN format.');
    return;
  }

  if (!captchaCode.trim()) {
    setError('Please enter the CAPTCHA code.');
    return;
  }

  if (!captchaData?.captchaId || captchaData.sessionCode !== sessionCode) {
    setError('CAPTCHA expired. Please refresh and try again.');
    await fetchCaptcha(sessionCode);
    return;
  }

  const queue = sessions.map((s) => s.code);

  setSessionQueue(queue);
  setSessionIndex(0);
  setSessionResults([]);
  setCheckedSessions([]);
  setSkippedSessions([]);
  setIsMultiFetching(true);
  setSubmitting(true);

  try {
    const response = await fetch('/api/vtu/scrape', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usn: cleanUsn,
        captchacode: captchaCode.trim(),
        captchaId: captchaData.captchaId,
        token: captchaData.token || '',
        cookie: captchaData.cookie || '',
        sessionCode
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Unable to fetch result.');
    }

    const firstResult = result.data;

    setSessionResults([firstResult]);
    setCheckedSessions([sessionCode]);
    setFetchedResult(firstResult);
    onResultFetched?.(firstResult);

    const remainingSessions = queue.filter(
      (code) => code !== sessionCode
    );

    if (remainingSessions.length > 0) {
      setSessionQueue(remainingSessions);
      setSessionIndex(1);
      setSessionCode(remainingSessions[0]);

      setError(
        `Session 1 completed. Please solve the CAPTCHA for ${remainingSessions[0]}.`
      );

      await fetchCaptcha(remainingSessions[0]);
    } else {
      setIsMultiFetching(false);
      setError(null);
    }
  } catch (err) {
    setError(err.message || 'VTU result fetching failed.');
    await fetchCaptcha(sessionCode);
  } finally {
    setSubmitting(false);
  }
};
const handleSkipSession = async () => {
  if (submitting || !isMultiFetching) return;

  const queue = sessionQueue.length > 0
    ? sessionQueue
    : sessions.map((s) => s.code);

  const remainingSessions = queue.filter(
    (code) => code !== sessionCode
  );

  setSkippedSessions((previous) =>
    previous.includes(sessionCode)
      ? previous
      : [...previous, sessionCode]
  );

  if (remainingSessions.length > 0) {
    const nextSession = remainingSessions[0];

    setSessionQueue(remainingSessions);
    setSessionIndex(checkedSessions.length + skippedSessions.length + 1);
    setSessionCode(nextSession);
    setCaptchaCode('');
    setError(`Skipped ${sessionCode}. Now solve the CAPTCHA for ${nextSession}.`);

    await fetchCaptcha(nextSession);
  } else {
    setSessionQueue([]);
    setIsMultiFetching(false);
    setError('All examination sessions have been checked or skipped. No more sessions remain.');
  }
};  
const handleSaveToAccount = async () => {
    if (!fetchedResult) return;
    if (!currentUser) {
      onNavigatePage?.('login');
      return;
    }
    setSaving(true);
    setSaveMessage(null);
    try {
      await onSaveResult?.(fetchedResult);
      setSaveMessage({ type: 'success', text: 'Result saved to your private student dashboard.' });
    } catch (err) {
      setSaveMessage({ type: 'error', text: err.message || 'Could not save result.' });
    } finally {
      setSaving(false);
    }
  };

  const loadManualTemplate = async () => {
    setManualLoading(true);
    setManualResult(null);
    try {
      const res = await fetch(`/api/syllabus/${manualScheme}/${manualBranch}/${manualSemester}`);
      const data = await res.json();
      if (res.ok && data.subjects?.length > 0) {
        setManualSubjects(
          data.subjects.map((s) => ({
            code: s.code,
            name: s.name,
            credits: s.credits ?? 3,
            cieMarks: 40,
            seeMarks: 40
          }))
        );
      } else {
        setManualSubjects([
          { code: `${manualScheme.slice(-2)}${manualBranch}${manualSemester}1`, name: 'Subject 1', credits: 4, cieMarks: 40, seeMarks: 40 }
        ]);
      }
    } catch {
      setManualSubjects([
        { code: `${manualScheme.slice(-2)}${manualBranch}${manualSemester}1`, name: 'Subject 1', credits: 4, cieMarks: 40, seeMarks: 40 }
      ]);
    } finally {
      setManualLoading(false);
    }
  };

  const calculateManualSGPA = async (e) => {
    e.preventDefault();
    setManualLoading(true);
    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheme: manualScheme,
          semesters: [
            {
              semester: Number(manualSemester),
              semesterLabel: `Semester ${manualSemester}`,
              subjects: manualSubjects.map((s) => ({
                code: s.code,
                name: s.name,
                credits: Number(s.credits) || 0,
                cieMarks: Number(s.cieMarks) || 0,
                seeMarks: Number(s.seeMarks) || 0,
                totalMarks: (Number(s.cieMarks) || 0) + (Number(s.seeMarks) || 0)
              }))
            }
          ]
        })
      });
      const data = await res.json();
      if (res.ok) setManualResult(data);
    } finally {
      setManualLoading(false);
    }
  };

  const displayedSem = fetchedResult?.semesters?.[0] || null;
  const backlogSubjects = fetchedResult?.backlogSubjects || [];

  return (
    <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Centered Result Fetching Form */}
      <div className="max-w-xl mx-auto vtu-card overflow-hidden no-print">
        <div className="vtu-card-header text-center">
          <h2
            className="text-base sm:text-lg font-bold text-[#003366] uppercase tracking-wide"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            VTU STUDENT EXAMINATION RESULTS
          </h2>
          <p className="text-[11px] font-normal normal-case text-[#495057] mt-1">
            Enter your University Seat Number and security verification code to access your semester examination results.
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
           {isMultiFetching && (
  <div className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
    <p className="font-semibold">
      Checking Examination Sessions
    </p>
    <p>
      Successfully checked: {checkedSessions.length}
    </p>
    <p>
      Skipped: {skippedSessions.length}
    </p>
    <p>
      Total sessions: {sessions.length}
    </p>
  </div>
)} 
            {/* Field 1: Examination Session */}
            <div>
              <label
                htmlFor="vtu-session-select"
                className="block text-xs font-bold uppercase tracking-wider text-[#333333] mb-1.5"
              >
                Examination Session <span className="text-[#dc3545]">*</span>
              </label>
              <select
                id="vtu-session-select"
                value={sessionCode}
                onChange={handleSessionChange}
                disabled={loadingSessions || submitting}
                className="vtu-input text-xs sm:text-sm font-medium cursor-pointer"
                required
              >
                {loadingSessions ? (
                  <option value="">Loading available VTU examination sessions...</option>
                ) : sessions.length === 0 ? (
                  <option value="">No examination sessions available</option>
                ) : (
                  sessions.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.title.toUpperCase()}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Field 2: University Seat Number (USN) */}
            <div>
              <label
                htmlFor="vtu-usn-input"
                className="block text-xs font-bold uppercase tracking-wider text-[#333333] mb-1.5"
              >
                University Seat Number (USN) <span className="text-[#dc3545]">*</span>
              </label>
              <input
                id="vtu-usn-input"
                type="text"
                value={usn}
                onChange={(e) => setUsn(e.target.value.toUpperCase())}
                placeholder="ENTER YOUR USN (E.G. 4MW21CS045)"
                maxLength={12}
                required
                disabled={submitting}
                className="vtu-input font-mono font-bold tracking-wider uppercase"
              />
            </div>

            {/* Field 3: Security CAPTCHA */}
            <div className="border border-[#dee2e6] bg-[#f8f9fa] p-3.5 rounded-[2px] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="vtu-captcha-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[#333333]"
                >
                  Security CAPTCHA <span className="text-[#dc3545]">*</span>
                </label>
                <span className="text-[11px] font-semibold text-[#003366]">
                  Case-Sensitive
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="h-12 w-44 bg-white border border-[#ced4da] rounded-[2px] flex items-center justify-center overflow-hidden flex-shrink-0">
                  {loadingCaptcha ? (
                    <span className="text-xs text-[#495057]">Loading CAPTCHA...</span>
                  ) : captchaData?.captchaImage ? (
                    <img
                      src={captchaData.captchaImage}
                      alt="Official VTU CAPTCHA"
                      onClick={() => !loadingCaptcha && !submitting && fetchCaptcha(sessionCode)}
                      title="Click to refresh CAPTCHA"
                      className="h-full w-full object-contain cursor-pointer select-none"
                    />
                  ) : (
                    <span className="text-xs text-[#6c757d]">CAPTCHA Unavailable</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fetchCaptcha(sessionCode)}
                  disabled={loadingCaptcha || submitting || !sessionCode}
                  className="vtu-btn-secondary text-xs py-2.5 px-3 flex-shrink-0"
                >
                  REFRESH CAPTCHA
                </button>
              </div>

              <input
                id="vtu-captcha-input"
                type="text"
                value={captchaCode}
                onChange={(e) => setCaptchaCode(e.target.value)}
                placeholder="ENTER CAPTCHA CODE"
                maxLength={8}
                required
                autoComplete="off"
                spellCheck="false"
                disabled={submitting || loadingCaptcha}
                className="vtu-input font-mono font-bold tracking-widest"
              />
            </div>

            {/* Only SUBMIT and RESET buttons */}
            <div className="flex items-center gap-3 pt-2 border-t border-[#dee2e6]">
              <button
                type="submit"
                {isMultiFetching && (
  <button
    type="button"
    onClick={handleSkipSession}
    disabled={submitting}
    className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
  >
    Skip This Session →
  </button>
)}
                disabled={submitting || loadingSessions}
                className="vtu-btn-primary flex-1"
              >
                {submitting ? 'FETCHING...' : 'SUBMIT'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={submitting}
                className="vtu-btn-secondary flex-1"
              >
                RESET
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-[#f8d7da] border border-[#f5c6cb] text-[#721c24] rounded-[2px] text-xs space-y-2">
              <p className="font-semibold">{error}</p>
              {portalUnavailable && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowManualFallback(true);
                      if (manualSubjects.length === 0) loadManualTemplate();
                    }}
                    className="underline font-bold text-[#003366] cursor-pointer"
                  >
                    Open Manual Result Entry / SGPA Calculator Fallback →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* VTU-Style Result Display After Successful Submission */}
      {fetchedResult && displayedSem && (
        <div className="max-w-4xl mx-auto vtu-card overflow-hidden">
          <div className="vtu-card-header flex flex-wrap items-center justify-between gap-2">
            <span>VISVESVARAYA TECHNOLOGICAL UNIVERSITY — EXAMINATION RESULT</span>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="vtu-btn-secondary py-1 px-3 text-[11px]"
              >
                PRINT RESULT
              </button>
              <button
                type="button"
                onClick={() => exportGradeCardPDF(fetchedResult)}
                className="vtu-btn-secondary py-1 px-3 text-[11px]"
              >
                DOWNLOAD PDF
              </button>
              <button
                type="button"
                onClick={handleSaveToAccount}
                disabled={saving}
                className="vtu-btn-primary py-1 px-3 text-[11px]"
              >
                {currentUser ? (saving ? 'SAVING...' : 'SAVE TO DASHBOARD') : 'LOGIN TO SAVE'}
              </button>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {saveMessage && (
              <div
                className={`p-2.5 rounded-[2px] text-xs border no-print ${
                  saveMessage.type === 'success'
                    ? 'bg-[#d1e7dd] border-[#badbcc] text-[#0f5132]'
                    : 'bg-[#f8d7da] border-[#f5c6cb] text-[#721c24]'
                }`}
              >
                {saveMessage.text}
              </div>
            )}

            {/* STUDENT DETAILS */}
            <table className="w-full text-xs border border-[#ced4da] border-collapse">
              <tbody>
                <tr className="border-b border-[#ced4da]">
                  <th className="bg-[#f8f9fa] text-left p-2 w-44 font-bold text-[#333333] border-r border-[#ced4da]">
                    Student Name
                  </th>
                  <td className="p-2 font-semibold">{fetchedResult.studentName}</td>
                  <th className="bg-[#f8f9fa] text-left p-2 w-44 font-bold text-[#333333] border-l border-r border-[#ced4da]">
                    University Seat Number
                  </th>
                  <td className="p-2 font-mono font-bold text-[#003366]">{fetchedResult.usn}</td>
                </tr>
                <tr className="border-b border-[#ced4da]">
                  <th className="bg-[#f8f9fa] text-left p-2 font-bold text-[#333333] border-r border-[#ced4da]">
                    College Name
                  </th>
                  <td className="p-2">{fetchedResult.collegeName || 'VTU Affiliated Institution'}</td>
                  <th className="bg-[#f8f9fa] text-left p-2 font-bold text-[#333333] border-l border-r border-[#ced4da]">
                    Semester
                  </th>
                  <td className="p-2 font-semibold">Semester {displayedSem.semester}</td>
                </tr>
                <tr>
                  <th className="bg-[#f8f9fa] text-left p-2 font-bold text-[#333333] border-r border-[#ced4da]">
                    Examination Session
                  </th>
                  <td className="p-2" colSpan={3}>
                    {fetchedResult.resultSession?.title || sessionCode}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SUBJECT-WISE RESULT TABLE */}
            <div className="overflow-x-auto border border-[#ced4da]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#003366] text-white">
                  <tr>
                    <th className="py-2.5 px-3 border-r border-white/15">Subject Code</th>
                    <th className="py-2.5 px-3 border-r border-white/15">Subject Name</th>
                    <th className="py-2.5 px-2 text-center border-r border-white/15">Credits</th>
                    <th className="py-2.5 px-2 text-center border-r border-white/15">Marks</th>
                    <th className="py-2.5 px-2 text-center border-r border-white/15">Grade</th>
                    <th className="py-2.5 px-2 text-center border-r border-white/15">Grade Point</th>
                    <th className="py-2.5 px-3 text-center">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dee2e6]">
                 {(fetchedResult?.semesters || []).map((semester, semesterIndex) => (
  <React.Fragment key={semester.semester || semesterIndex}>
    <tr className="bg-blue-100">
      <td colSpan="7" className="py-2 px-3 font-bold text-[#003366]">
        Semester {semester.semester}
      </td>
    </tr>

    {(semester.subjects || []).map((sub, idx) => {
      const isPass = sub.grade !== 'F' && Number(sub.gradePoints) > 0;

      return (
        <tr
          key={`${semester.semester}-${sub.code}-${idx}`}
          className={idx % 2 === 0 ? 'bg-white' : 'bg-[#f8f9fa]'}
        >
          <td className="py-2 px-3 font-mono font-bold text-[#003366]">{sub.code}</td>
          <td className="py-2 px-3">{sub.name}</td>
          <td className="py-2 px-2 text-center font-mono">{sub.credits}</td>
          <td className="py-2 px-2 text-center font-mono font-bold">{sub.totalMarks}</td>
          <td className="py-2 px-2 text-center font-bold">{sub.grade}</td>
          <td className="py-2 px-2 text-center font-mono">{sub.gradePoints}</td>
          <td className={`py-2 px-3 text-center font-bold ${isPass ? 'text-[#198754]' : 'text-[#dc3545]'}`}>
            {sub.result || (isPass ? 'P' : 'F')}
          </td>
        </tr>
      );
    })}
  </React.Fragment>
))} 
                </tbody>
              </table>
            </div>

            {/* Summary Footer */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#f8f9fa] border border-[#ced4da] p-3 text-xs">
              <div>
                <span className="text-[#6c757d] font-semibold uppercase block">Total Credits</span>
                <span className="font-mono font-bold text-sm text-[#212529]">{displayedSem.credits}</span>
              </div>
              <div>
                <span className="text-[#6c757d] font-semibold uppercase block">Semester SGPA</span>
                <span className="font-mono font-bold text-sm text-[#003366]">
                  {Number(displayedSem.sgpa || 0).toFixed(2)} / 10.00
                </span>
              </div>
              <div>
                <span className="text-[#6c757d] font-semibold uppercase block">Result Status</span>
                <span className={`font-bold text-sm ${displayedSem.backlogs > 0 ? 'text-[#dc3545]' : 'text-[#198754]'}`}>
                  {displayedSem.backlogs > 0 ? `FAIL (${displayedSem.backlogs} Backlog${displayedSem.backlogs > 1 ? 's' : ''})` : 'PASS'}
                </span>
              </div>
            </div>

            {backlogSubjects.length > 0 && (
              <div className="p-3 bg-[#f8d7da] border border-[#f5c6cb] text-[#721c24] rounded-[2px] text-xs">
                <strong>Backlog Subjects:</strong>{' '}
                {backlogSubjects.map((b) => `${b.code} (${b.name})`).join(', ')}
              </div>
            )}

            {backlogSubjects.length > 0 && (
              <div className="p-3 bg-[#f8d7da] border border-[#f5c6cb] text-[#721c24] rounded-[2px] text-xs">
                <strong>Backlog Subjects:</strong>{' '}
                {backlogSubjects.map((b) => `${b.code} (${b.name})`).join(', ')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Manual Entry Fallback (shown only when requested if VTU portal is unavailable) */}
      {showManualFallback && (
        <div className="max-w-4xl mx-auto vtu-card overflow-hidden no-print">
          <div className="vtu-card-header flex items-center justify-between">
            <span>Manual Result Entry Fallback (Offline SGPA Calculator)</span>
            <button
              type="button"
              onClick={() => setShowManualFallback(false)}
              className="text-xs underline cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold uppercase text-[#333333] mb-1">Scheme</label>
                <select value={manualScheme} onChange={(e) => setManualScheme(e.target.value)} className="vtu-input text-xs">
                  <option value="2022">2022 Scheme</option>
                  <option value="2021">2021 Scheme</option>
                  <option value="2018">2018 Scheme</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#333333] mb-1">Branch</label>
                <select value={manualBranch} onChange={(e) => setManualBranch(e.target.value)} className="vtu-input text-xs">
                  <option value="CS">CS</option>
                  <option value="IS">IS</option>
                  <option value="EC">EC</option>
                  <option value="EE">EE</option>
                  <option value="ME">ME</option>
                  <option value="CV">CV</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#333333] mb-1">Semester</label>
                <select value={manualSemester} onChange={(e) => setManualSemester(Number(e.target.value))} className="vtu-input text-xs">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>
              <button type="button" onClick={loadManualTemplate} disabled={manualLoading} className="vtu-btn-secondary text-xs">
                {manualLoading ? 'Loading...' : 'Load Syllabus'}
              </button>
            </div>

            <form onSubmit={calculateManualSGPA} className="space-y-3">
              <div className="overflow-x-auto border border-[#ced4da]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#e9ecef]">
                    <tr>
                      <th className="py-2 px-2">Code</th>
                      <th className="py-2 px-2">Subject Name</th>
                      <th className="py-2 px-2 w-20">Credits</th>
                      <th className="py-2 px-2 w-20">CIE</th>
                      <th className="py-2 px-2 w-20">SEE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dee2e6]">
                    {manualSubjects.map((sub, i) => (
                      <tr key={i}>
                        <td className="p-1.5">
                          <input
                            type="text"
                            value={sub.code}
                            onChange={(e) => {
                              const next = [...manualSubjects];
                              next[i].code = e.target.value.toUpperCase();
                              setManualSubjects(next);
                            }}
                            className="vtu-input py-1 px-2 text-xs font-mono"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="text"
                            value={sub.name}
                            onChange={(e) => {
                              const next = [...manualSubjects];
                              next[i].name = e.target.value;
                              setManualSubjects(next);
                            }}
                            className="vtu-input py-1 px-2 text-xs"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="10"
                            value={sub.credits}
                            onChange={(e) => {
                              const next = [...manualSubjects];
                              next[i].credits = e.target.value;
                              setManualSubjects(next);
                            }}
                            className="vtu-input py-1 px-2 text-xs font-mono"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={sub.cieMarks}
                            onChange={(e) => {
                              const next = [...manualSubjects];
                              next[i].cieMarks = e.target.value;
                              setManualSubjects(next);
                            }}
                            className="vtu-input py-1 px-2 text-xs font-mono"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={sub.seeMarks}
                            onChange={(e) => {
                              const next = [...manualSubjects];
                              next[i].seeMarks = e.target.value;
                              setManualSubjects(next);
                            }}
                            className="vtu-input py-1 px-2 text-xs font-mono"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button type="submit" disabled={manualLoading || manualSubjects.length === 0} className="vtu-btn-primary text-xs">
                Calculate SGPA
              </button>
            </form>

            {manualResult && (
              <div className="p-3 bg-[#e8f1f8] border border-[#b8d4ea] text-xs">
                <strong className="text-[#003366]">Calculated SGPA:</strong>{' '}
                <span className="font-mono font-bold text-sm text-[#003366]">
                  {Number(manualResult.cgpa || 0).toFixed(2)} / 10.00
                </span>
                {' '}| <strong>Credits:</strong> {manualResult.totalCredits} | <strong>Class:</strong> {manualResult.classification}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
