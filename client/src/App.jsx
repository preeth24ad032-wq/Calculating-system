import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomeResultPortal from './components/HomeResultPortal';
import StudentDashboard from './components/StudentDashboard';
import StudentLoginView from './components/StudentLoginView';
import StudentRegistrationView from './components/StudentRegistrationView';
import { fetchStudentProfile, fetchStudentAcademicResults } from './services/studentData';
import { calculateAcademicSummary } from './utils/gpaCalculator';

export default function App() {
  const [authChecking, setAuthChecking] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [activePage, setActivePage] = useState('home'); // 'home' | 'login' | 'register' | 'dashboard'
  const [hasFetchedResult, setHasFetchedResult] = useState(false);

  const [profile, setProfile] = useState(null);
  const [academicData, setAcademicData] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState(null);
  const lastLoadedUserRef = useRef(null);

  const loadStudentData = useCallback(async (user, { force = false } = {}) => {
    if (!user?.id) return;
    if (!force && lastLoadedUserRef.current === user.id) return;
    lastLoadedUserRef.current = user.id;
    setLoadingData(true);
    setDataError(null);
    try {
      const [studentProfile, summary] = await Promise.all([
        fetchStudentProfile(user),
        fetchStudentAcademicResults(user)
      ]);
      setProfile({
        ...studentProfile,
        mobileNumber: user.user_metadata?.mobile_number || ''
      });
      setAcademicData(summary);
    } catch (err) {
      console.error('[StudentDashboard] Data load error:', err);
      setDataError(err.message || 'Unable to load your academic records.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let subscription = null;

    const handleSessionUser = (user) => {
      setCurrentUser(user);
      loadStudentData(user);
    };

    const initAuth = async () => {
      if (typeof window === 'undefined' || !window.supabaseClient) {
        setAuthChecking(false);
        return;
      }

      try {
        const { data: { session } } = await window.supabaseClient.auth.getSession();
        if (session?.user) {
          handleSessionUser(session.user);
        }

        const { data } = window.supabaseClient.auth.onAuthStateChange((event, nextSession) => {
          if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && nextSession?.user) {
            handleSessionUser(nextSession.user);
          } else if (event === 'SIGNED_OUT') {
            lastLoadedUserRef.current = null;
            setCurrentUser(null);
            setProfile(null);
            setAcademicData(null);
            setActivePage('home');
          }
        });
        subscription = data?.subscription;
      } catch (err) {
        console.warn('[Supabase Auth] Session check error:', err);
      } finally {
        setAuthChecking(false);
      }
    };

    initAuth();

    const onConfirmed = (e) => {
      if (e.detail?.user) {
        handleSessionUser(e.detail.user);
        setActivePage('dashboard');
      }
    };
    window.addEventListener('supabase:confirmed', onConfirmed);

    return () => {
      subscription?.unsubscribe?.();
      window.removeEventListener('supabase:confirmed', onConfirmed);
    };
  }, [loadStudentData]);

  const handleLogout = async () => {
    try {
      if (typeof window.signOutStudent === 'function') {
        await window.signOutStudent();
      } else if (window.supabaseClient) {
        await window.supabaseClient.auth.signOut();
      }
    } catch (err) {
      console.warn('[Auth] Sign out error:', err);
    } finally {
      lastLoadedUserRef.current = null;
      setCurrentUser(null);
      setProfile(null);
      setAcademicData(null);
      setActivePage('home');
    }
  };

  const handleNavigatePage = (page) => {
    if (page === 'dashboard' && !currentUser) {
      setActivePage('login');
    } else {
      setActivePage(page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDashboard = () => {
    if (currentUser) {
      setActivePage('dashboard');
    } else {
      setActivePage('login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveResult = async (scrapedData) => {
    if (!currentUser) {
      setActivePage('login');
      return;
    }
    if (typeof window.saveVTUResultToSupabase === 'function') {
      const res = await window.saveVTUResultToSupabase(currentUser, scrapedData);
      if (res?.saved === false && res?.error) {
        throw new Error(res.error);
      }
      await loadStudentData(currentUser, { force: true });
      return;
    }

    const normalizedSemesters = (scrapedData?.semesters || []).map((sem) => ({
      semester: sem.semester,
      semesterName: sem.semesterLabel || `Semester ${sem.semester}`,
      subjects: (sem.subjects || []).map((sub) => ({
        code: sub.code,
        name: sub.name,
        credits: sub.credits,
        internalMarks: sub.cieMarks ?? sub.internalMarks ?? 0,
        externalMarks: sub.seeMarks ?? sub.externalMarks ?? 0,
        totalMarks: sub.totalMarks ?? ((sub.cieMarks ?? 0) + (sub.seeMarks ?? 0)),
        grade: sub.grade,
        gradePoints: sub.gradePoints,
        status: sub.result
      }))
    }));
    setAcademicData(calculateAcademicSummary(normalizedSemesters));
  };

  const showWatermark = ['home', 'login', 'register'].includes(activePage);

  return (
    <div className="min-h-screen flex flex-col vtu-portal-bg text-[#212529] vtu-watermark-container">
      {showWatermark && (
        <div className="vtu-watermark-bg" aria-hidden="true">
          <img src="/vtu-logo.png" alt="" />
        </div>
      )}

      <Header
        currentUser={currentUser}
        hasFetchedResult={hasFetchedResult}
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenDashboard={handleOpenDashboard}
        onLogout={handleLogout}
      />

      <main className="flex-1 relative z-10">
        {authChecking ? (
          <div className="max-w-7xl mx-auto px-4 py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-[#003366] animate-spin" />
            <p className="text-sm text-[#495057]">Initializing VTU Student Portal...</p>
          </div>
        ) : activePage === 'register' ? (
          <StudentRegistrationView onNavigatePage={handleNavigatePage} />
        ) : activePage === 'login' ? (
          <StudentLoginView
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              setActivePage('dashboard');
              loadStudentData(user);
            }}
            onNavigatePage={handleNavigatePage}
          />
        ) : activePage === 'dashboard' && currentUser ? (
          <StudentDashboard
            currentUser={currentUser}
            profile={profile}
            academicData={academicData}
            loading={loadingData}
            error={dataError}
            onRetry={() => loadStudentData(currentUser, { force: true })}
            onSaveResult={handleSaveResult}
            onLogout={handleLogout}
            onNavigatePage={handleNavigatePage}
          />
        ) : (
          <HomeResultPortal
            currentUser={currentUser}
            onSaveResult={handleSaveResult}
            onResultFetched={() => setHasFetchedResult(true)}
            onNavigatePage={handleNavigatePage}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
