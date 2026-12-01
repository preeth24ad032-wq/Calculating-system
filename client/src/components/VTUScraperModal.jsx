import React, { useState, useEffect, useRef } from 'react';
import {
  RefreshCw,
  AlertCircle,
  Loader2,
  X
} from 'lucide-react';

function mergeScrapedResults(records) {
  const semestersByNumber = new Map();

  records.forEach((record) => {
    (record.semesters || []).forEach((semester) => {
      const mergedSemester = semestersByNumber.get(semester.semester) || {
        ...semester,
        subjects: []
      };
      const subjectIndexes = new Map(
        mergedSemester.subjects.map((subject, index) => [subject.code, index])
      );

      (semester.subjects || []).forEach((subject) => {
        const existingIndex = subjectIndexes.get(subject.code);
        if (existingIndex === undefined) {
          subjectIndexes.set(subject.code, mergedSemester.subjects.length);
          mergedSemester.subjects.push(subject);
        } else if (subject.isRevalued && !mergedSemester.subjects[existingIndex].isRevalued) {
          mergedSemester.subjects[existingIndex] = subject;
        }
      });

      semestersByNumber.set(semester.semester, mergedSemester);
    });
  });

  const semesters = [...semestersByNumber.values()]
    .sort((a, b) => a.semester - b.semester)
    .map((semester) => ({
      ...semester,
      semesterLabel: `Semester ${semester.semester}`
    }));

  return {
    ...records[0],
    currentSemester: semesters.at(-1)?.semester || 1,
    semesters,
    sourceNotice: `Combined results from ${records.length} VTU examination cycle(s)`
  };
}

export default function VTUScraperModal({
  isOpen,
  onClose,
  initialUSN = '',
  onScrapeSuccess
}) {
  const [usnInput, setUsnInput] = useState(initialUSN || '');
  const [sessionCode, setSessionCode] = useState('MJ26cbcs');
  const [sessions, setSessions] = useState([
    { code: 'MJ26cbcs', title: 'May / June 2026 Examination (CBCS Regular)' },
    { code: 'SME26cbcs', title: 'Summer / Makeup 2026 Examination (CBCS)' },
    { code: 'MakeUpEcbcs25', title: 'Makeup Examination 2025 (CBCS)' },
    { code: 'ODEN26cbcs', title: 'November 2026 ODE Examination' }
  ]);
  const [captchaData, setCaptchaData] = useState(null);
  const [captchaCode, setCaptchaCode] = useState('');
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [scrapeStep, setScrapeStep] = useState('');
  const [error, setError] = useState(null);
  const [collectedResults, setCollectedResults] = useState([]);
  const [processedSessionCodes, setProcessedSessionCodes] = useState([]);
  const [skippedSessionCodes, setSkippedSessionCodes] = useState([]);
  const captchaRequestId = useRef(0);

  const currentSession = sessions.find((session) => session.code === sessionCode);
  const collectedSessionCodes = collectedResults
    .map((record) => record.resultSession?.code)
    .filter(Boolean);
  const allSessionsProcessed = sessions.length > 0
    && sessions.every((session) => processedSessionCodes.includes(session.code));
  const collectedSemesterCount = new Set(
    collectedResults.flatMap((record) => (record.semesters || []).map((semester) => semester.semester))
  ).size;
  const collectedSubjectCount = new Set(
    collectedResults.flatMap((record) => (record.semesters || []).flatMap((semester) => (
      (semester.subjects || []).map((subject) => `${semester.semester}:${subject.code}`)
    )))
  ).size;

  // Sync initial USN
  useEffect(() => {
    if (initialUSN) setUsnInput(initialUSN);
  }, [initialUSN]);

  // Fetch fresh CAPTCHA
  const fetchCaptcha = async (selectedSession = sessionCode) => {
    const requestId = ++captchaRequestId.current;
    setLoadingCaptcha(true);
    setError(null);
    setCaptchaData(null);
    setCaptchaCode('');
    try {
      const res = await fetch(`/api/vtu/captcha?session=${encodeURIComponent(selectedSession)}`);
      const data = await res.json();
      if (requestId !== captchaRequestId.current) return;
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch CAPTCHA from VTU examination server.');
      }
      setCaptchaData(data);
    } catch (err) {
      if (requestId !== captchaRequestId.current) return;
      console.warn('Captcha fetch warning:', err);
      setError(
        'Unable to load Security CAPTCHA from VTU examination portal. Please verify connection and click Refresh.'
      );
    } finally {
      if (requestId === captchaRequestId.current) setLoadingCaptcha(false);
    }
  };

  // Fetch available exam sessions from backend on open and load initial captcha
  useEffect(() => {
    if (isOpen) {
      let active = true;
      fetch('/api/vtu/sessions')
        .then((r) => {
          if (!r.ok) throw new Error('Failed to retrieve VTU examination sessions.');
          return r.json();
        })
        .then((res) => {
          if (!active) return;
          if (res.sessions && res.sessions.length > 0) {
            setSessions(res.sessions);
            const activeCode = res.sessions.some((s) => s.code === sessionCode)
              ? sessionCode
              : res.sessions[0].code;
            setSessionCode(activeCode);
            fetchCaptcha(activeCode);
          } else {
            fetchCaptcha(sessionCode);
          }
        })
        .catch(() => {
          if (active) {
            fetchCaptcha(sessionCode);
          }
        });

      return () => {
        active = false;
      };
    }
  }, [isOpen]);

  const handleSessionChange = (e) => {
    const newSession = e.target.value;
    setSessionCode(newSession);
    setCaptchaData(null);
    setCaptchaCode('');
    setError(null);
    fetchCaptcha(newSession);
  };

  const advanceToNextSession = (completedCode, skipped = false) => {
    const updatedProcessedCodes = [...new Set([...processedSessionCodes, completedCode])];
    setProcessedSessionCodes(updatedProcessedCodes);
    if (skipped) {
      setSkippedSessionCodes((previous) => [...new Set([...previous, completedCode])]);
    }
    const nextSession = sessions.find((session) => (
      !updatedProcessedCodes.includes(session.code)
    ));
    if (nextSession) {
      setSessionCode(nextSession.code);
      setError(null);
      fetchCaptcha(nextSession.code);
    } else {
      setError(null);
    }
  };

  const handleSkipSession = () => {
    if (!currentSession) return;
    advanceToNextSession(currentSession.code, true);
    setCaptchaData(null);
    setCaptchaCode('');
  };

  const handleReset = () => {
    setUsnInput('');
    setCaptchaCode('');
    setError(null);
    fetchCaptcha(sessionCode);
  };

  const handleClose = () => {
    setCollectedResults([]);
    setProcessedSessionCodes([]);
    setSkippedSessionCodes([]);
    setError(null);
    onClose();
  };

  const handleFinish = () => {
    if (!collectedResults.length) return;
    onScrapeSuccess?.(mergeScrapedResults(collectedResults));
    handleClose();
  };

  const handleScrape = async (e) => {
    e.preventDefault();
    const cleanUsn = usnInput.trim().toUpperCase();
    if (!cleanUsn) {
      setError('Please enter your University Seat Number (USN).');
      return;
    }

    const isValidUSN = /^[1-4][A-Z]{2}[0-9]{2}[A-Z]{2,4}[0-9]{2,3}$/i.test(cleanUsn);
    if (!isValidUSN) {
      setError('Please enter a valid University Seat Number (e.g., 4MW21CS045).');
      return;
    }

    if (!captchaCode.trim()) {
      setError('Please enter the 6-character Security CAPTCHA code shown in the image.');
      return;
    }
    if (!captchaData || captchaData.sessionCode !== sessionCode) {
      // sessionCode mismatch: try to refresh first
      setError('A fresh CAPTCHA is required for the selected examination cycle. Click Refresh and wait for the image to load.');
      fetchCaptcha(sessionCode);
      return;
    }

    setScraping(true);
    setError(null);
    setScrapeStep('Connecting to VTU examination server...');

    try {
      await new Promise((r) => setTimeout(r, 400));
      setScrapeStep('Verifying security credentials and examination session...');

      const response = await fetch('/api/vtu/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usn: cleanUsn,
          captchacode: captchaCode.trim(),
          token: captchaData?.token || '',
          cookie: captchaData?.cookie || '',
          sessionCode
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const errMsg = result.error || result.message || 'Failed to retrieve examination results.';
        await fetchCaptcha(sessionCode);
        throw new Error(errMsg);
      }

      setScrapeStep('Retrieving and formatting official marks record...');
      await new Promise((r) => setTimeout(r, 400));

      const cycleResult = {
        ...result.data,
        resultSession: result.data.resultSession || {
          code: sessionCode,
          title: currentSession?.title || sessionCode,
          isReval: /rv/i.test(sessionCode)
        }
      };
      setCollectedResults((previous) => [...previous, cycleResult]);
      advanceToNextSession(sessionCode);
    } catch (err) {
      console.error('Fetch result error:', err);
      setError(err.message || 'Unable to retrieve marks card from examination portal.');
    } finally {
      setScraping(false);
      setScrapeStep('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-[2px] overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white text-slate-800 rounded-[3px] shadow-2xl border border-slate-300 my-6 overflow-hidden">

        {/* Traditional University Portal Header */}
        <div className="bg-[#003366] text-white px-4 sm:px-6 py-3.5 sm:py-4 border-b-4 border-[#e69500] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4">
            <img
              src="/vtu-logo.png"
              alt="VTU Emblem"
              className="h-12 sm:h-14 w-auto object-contain bg-white rounded-[2px] p-1 flex-shrink-0"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="text-left">
              <h1 className="text-sm sm:text-base md:text-lg font-bold tracking-wide uppercase font-serif text-white leading-tight">
                Visvesvaraya Technological University
              </h1>
              <p className="text-[10px] sm:text-[11px] text-slate-200 tracking-wider">
                "Jnana Sangama", Belagavi - 590 018, Karnataka, India
              </p>
              <h2 className="text-xs sm:text-sm font-bold text-[#ffdd57] uppercase tracking-wider mt-0.5">
                Examination Results
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-[2px] transition-colors border border-white/20 flex items-center gap-1 text-xs font-semibold"
            title="Close Results Window"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">CLOSE</span>
          </button>
        </div>

        {/* Portal Section Bar */}
        <div className="bg-[#e9ecef] border-b border-[#dee2e6] px-4 sm:px-6 py-2 flex items-center justify-between text-xs text-[#495057]">
          <span className="font-bold uppercase tracking-wider text-[#003366]">
            Candidate Results Verification
          </span>
          <span className="text-[11px] text-slate-600 font-semibold uppercase tracking-wide">
            Official Results Portal
          </span>
        </div>

        {/* Main Content Area */}
        <div className="p-4 sm:p-6 bg-[#f8f9fa] space-y-4">

          {/* Result Search Form */}
          <form onSubmit={handleScrape} className="border border-[#ced4da] bg-white p-4 sm:p-5 rounded-[2px] shadow-sm space-y-4">

            {/* Field 1: Examination Session / Results Section */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#333333]">
                Examination Session / Results Section <span className="text-red-600">*</span>
              </label>
              <select
                value={sessionCode}
                onChange={handleSessionChange}
                disabled={scraping}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-[#ced4da] rounded-[2px] bg-white text-slate-900 font-medium focus:border-[#003366] focus:ring-1 focus:ring-[#003366] focus:outline-none cursor-pointer"
              >
                {sessions.map((s) => (
                  <option
                    key={s.code}
                    value={s.code}
                    disabled={processedSessionCodes.includes(s.code)}
                  >
                    {collectedSessionCodes.includes(s.code)
                      ? `[COLLECTED] ${s.title.toUpperCase()}`
                      : skippedSessionCodes.includes(s.code)
                        ? `[SKIPPED] ${s.title.toUpperCase()}`
                        : s.title.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {/* Field 2: University Seat Number (USN) */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#333333]">
                University Seat Number (USN) <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={usnInput}
                  onChange={(e) => setUsnInput(e.target.value.toUpperCase())}
                  placeholder="ENTER YOUR USN"
                  maxLength={12}
                  required
                  disabled={scraping || collectedResults.length > 0}
                  className="w-full px-3 pr-16 py-2 text-xs sm:text-sm border border-[#ced4da] rounded-[2px] bg-white text-slate-900 font-mono font-bold tracking-wider uppercase focus:border-[#003366] focus:ring-1 focus:ring-[#003366] focus:outline-none placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400"
                />
                <span className="absolute right-3 top-2 text-[11px] font-mono text-slate-400">
                  {usnInput.length} chars
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Format: VTU University Seat Number (e.g., 4MW21CS045 or 4MW22AIM01)
              </p>
            </div>

            {/* Field 3: Security CAPTCHA */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#333333]">
                  Security CAPTCHA <span className="text-red-600">*</span>
                </label>
                <span className="text-[11px] font-semibold text-[#003366] bg-[#e8f1f8] px-2 py-0.5 rounded-[2px] border border-[#b8d4ea]">
                  Exact Case Required
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* CAPTCHA Display Box */}
                <div className="relative h-12 w-44 bg-white border border-[#ced4da] rounded-[2px] flex items-center justify-center overflow-hidden flex-shrink-0">
                  {loadingCaptcha ? (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-[#003366]" />
                      <span>Loading...</span>
                    </div>
                  ) : captchaData?.captchaImage ? (
                    <img
                      src={captchaData.captchaImage}
                      alt="Security CAPTCHA"
                      onClick={() => !loadingCaptcha && !scraping && fetchCaptcha(sessionCode)}
                      title="Click to refresh CAPTCHA"
                      className="h-full w-full object-contain select-none cursor-pointer"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => !loadingCaptcha && !scraping && fetchCaptcha(sessionCode)}
                      className="text-xs text-[#003366] hover:underline font-semibold cursor-pointer px-2 text-center"
                      title="Click to load CAPTCHA"
                    >
                      Click to Load CAPTCHA
                    </button>
                  )}
                </div>

                {/* Refresh CAPTCHA Button */}
                <button
                  type="button"
                  onClick={() => fetchCaptcha(sessionCode)}
                  disabled={loadingCaptcha || scraping}
                  className="px-3 py-2 text-xs font-semibold bg-[#e9ecef] hover:bg-[#dde2e6] text-[#495057] border border-[#ced4da] rounded-[2px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 flex-shrink-0"
                  title="Refresh Security CAPTCHA"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingCaptcha ? 'animate-spin' : ''}`} />
                  <span>Refresh CAPTCHA</span>
                </button>

                {/* CAPTCHA Code Input */}
                <div className="flex-1 min-w-[130px]">
                  <input
                    type="text"
                    value={captchaCode}
                    onChange={(e) => setCaptchaCode(e.target.value)}
                    placeholder="ENTER CAPTCHA CODE"
                    maxLength={8}
                    required
                    disabled={scraping || loadingCaptcha}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-[#ced4da] rounded-[2px] bg-white text-slate-900 font-mono font-bold tracking-widest focus:border-[#003366] focus:ring-1 focus:ring-[#003366] focus:outline-none placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Enter the exact 6-character security code shown above (case-sensitive: distinguish uppercase and lowercase).
              </p>
            </div>

            {/* Field 4 & 5: Submit, Reset & Skip Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-2.5 border-t border-[#dee2e6]">
              <button
                type="submit"
                disabled={scraping || allSessionsProcessed}
                className="px-6 py-2 bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-[2px] border border-[#002244] transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2 shadow-sm"
              >
                {scraping ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>SUBMIT</span>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={scraping}
                className="px-5 py-2 bg-[#6c757d] hover:bg-[#5a6268] text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-[2px] border border-[#545b62] transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
              >
                RESET
              </button>

              <button
                type="button"
                onClick={handleSkipSession}
                disabled={scraping || allSessionsProcessed || !currentSession}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-[#003366] font-semibold text-xs uppercase tracking-wider rounded-[2px] border border-[#003366]/40 transition-colors cursor-pointer ml-auto disabled:opacity-40"
                title="Skip this cycle if no exam was written"
              >
                SKIP CYCLE
              </button>
            </div>

          </form>

          {/* Status Message (During Submission) */}
          {scraping && (
            <div className="p-3 bg-[#cce5ff] border border-[#b8daff] text-[#004085] rounded-[2px] text-xs flex items-center gap-2 font-medium">
              <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
              <span>{scrapeStep || 'Connecting to Examination Portal... Please wait.'}</span>
            </div>
          )}

          {/* Error Message Notice */}
          {error && !scraping && (
            <div className="p-3 bg-[#f8d7da] border border-[#f5c6cb] text-[#721c24] rounded-[2px] text-xs flex items-center justify-between gap-2 font-medium">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#721c24] flex-shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => fetchCaptcha(sessionCode)}
                className="underline text-[11px] font-bold uppercase hover:text-black"
              >
                Retry
              </button>
            </div>
          )}

          {/* Collected Results Overview */}
          {collectedResults.length > 0 && (
            <div className="border border-[#b8daff] bg-[#f0f7ff] p-3.5 rounded-[2px] text-xs space-y-2">
              <div className="font-bold text-[#003366] uppercase flex items-center justify-between">
                <span>Retrieved Examination Cycles ({collectedResults.length})</span>
                <span className="text-[11px] font-normal text-slate-600">
                  {collectedSemesterCount} Semester(s), {collectedSubjectCount} Course(s)
                </span>
              </div>
              <table className="w-full text-left border-collapse border border-[#ced4da] bg-white text-xs">
                <thead className="bg-[#e9ecef] text-[#495057]">
                  <tr>
                    <th className="border border-[#ced4da] px-2 py-1.5 font-bold">Examination Session</th>
                    <th className="border border-[#ced4da] px-2 py-1.5 font-bold">Semester</th>
                    <th className="border border-[#ced4da] px-2 py-1.5 font-bold text-center">Courses</th>
                  </tr>
                </thead>
                <tbody>
                  {collectedResults.map((record, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="border border-[#ced4da] px-2 py-1.5 font-semibold text-slate-800">
                        {record.resultSession?.title || record.resultSession?.code}
                      </td>
                      <td className="border border-[#ced4da] px-2 py-1.5">
                        Sem {(record.semesters || []).map((s) => s.semester).join(', ')}
                      </td>
                      <td className="border border-[#ced4da] px-2 py-1.5 font-mono text-center">
                        {(record.semesters || []).reduce((acc, s) => acc + (s.subjects || []).length, 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <button
                type="button"
                onClick={handleFinish}
                disabled={scraping}
                className="w-full py-2.5 bg-[#198754] hover:bg-[#157347] text-white font-bold text-xs uppercase tracking-wider rounded-[2px] border border-[#146c43] transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
              >
                PROCEED TO GPA DASHBOARD ({collectedResults.length} RECORD{collectedResults.length > 1 ? 'S' : ''})
              </button>
            </div>
          )}

          {allSessionsProcessed && !collectedResults.length && (
            <div className="p-3 bg-[#fff3cd] border border-[#ffeeba] text-[#856404] rounded-[2px] text-xs">
              No examination records were retrieved for the selected cycles. Please verify the entered USN or consult the academic engine.
            </div>
          )}

        </div>

        {/* Traditional University Footer */}
        <div className="bg-[#f1f3f5] border-t border-[#dee2e6] px-4 sm:px-6 py-2.5 text-center text-[11px] text-[#6c757d]">
          Visvesvaraya Technological University, Belagavi - 590 018. Official examination results portal.
        </div>

      </div>
    </div>
  );
}
