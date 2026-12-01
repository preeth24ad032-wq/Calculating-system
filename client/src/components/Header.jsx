import React from 'react';

export default function Header({
  currentUser,
  hasFetchedResult,
  activePage,
  onNavigatePage,
  onOpenDashboard,
  onLogout
}) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#003366] text-white border-b-4 border-[#e69500] shadow-sm no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* LEFT SIDE: VTU Official Logo + University Name + Belagavi + Subtitle */}
          <button
            type="button"
            onClick={() => onNavigatePage?.('home')}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-[2px] p-1 flex items-center justify-center flex-shrink-0 border border-slate-200">
              <img
                src="/vtu-logo.png"
                alt="Visvesvaraya Technological University Official Logo"
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <div>
              <h1
                className="text-sm sm:text-base lg:text-lg font-bold tracking-wide uppercase text-white leading-snug"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                VISVESVARAYA TECHNOLOGICAL UNIVERSITY
              </h1>
              <div className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-white/95">
                BELAGAVI
              </div>
              <p className="text-[11px] sm:text-xs font-semibold text-[#ffdd57] uppercase tracking-wider mt-0.5">
                STUDENT EXAMINATION RESULTS PORTAL
              </p>
            </div>
          </button>

          {/* RIGHT SIDE: STUDENT LOGIN, STUDENT REGISTRATION, and conditional STUDENT DASHBOARD */}
          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            {hasFetchedResult && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="px-3.5 py-2 text-xs font-bold uppercase tracking-wide rounded-[2px] bg-[#ffdd57] text-[#002244] border border-[#e69500] hover:bg-[#ffd22b] transition-colors cursor-pointer"
              >
                STUDENT DASHBOARD
              </button>
            )}

            {!currentUser ? (
              <button
                type="button"
                onClick={() => onNavigatePage?.('login')}
                className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wide rounded-[2px] border transition-colors cursor-pointer ${
                  activePage === 'login'
                    ? 'bg-white text-[#003366] border-white'
                    : 'bg-[#004488] text-white border-white/50 hover:bg-white/15'
                }`}
              >
                STUDENT LOGIN
              </button>
            ) : (
              <>
                {activePage !== 'dashboard' && !hasFetchedResult && (
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="px-3.5 py-2 text-xs font-bold uppercase tracking-wide rounded-[2px] bg-[#004488] text-white border border-white/50 hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    STUDENT DASHBOARD
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-3.5 py-2 text-xs font-bold uppercase tracking-wide rounded-[2px] bg-[#7f1d1d] text-white border border-rose-300/40 hover:bg-[#991b1b] transition-colors cursor-pointer"
                >
                  LOGOUT
                </button>
              </>
            )}

            <a
              href="./rege.html"
              className="px-3.5 py-2 text-xs font-bold uppercase tracking-wide rounded-[2px] border bg-[#002244] text-white border-white/40 hover:bg-white/15 transition-colors"
            >
              STUDENT REGISTRATION
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
