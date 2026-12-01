/**
 * supabase.js - Supabase Client Configuration & Database Connection
 *
 * Technology Stack:
 * - Frontend: HTML, CSS, JavaScript
 * - Backend / Auth: Supabase
 * - Database: PostgreSQL
 *
 * Configured Database Tables:
 * 1. schemes
 * 2. branches
 * 3. students
 * 4. subjects
 * 5. semester_results
 * 6. subject_results
 *
 * SECURITY NOTICE:
 * Use ONLY the Project URL and the Publishable (anon) Key in client-side code.
 * NEVER use or expose the Supabase 'service_role' secret key here.
 */

// =============================================================================
// 1. SUPABASE CREDENTIALS
// =============================================================================
const SUPABASE_URL = 'https://utsfcffvkaqiizxdqxup.supabase.co';

// Paste your Supabase Publishable / anon Key below:
// (Found in Supabase Dashboard -> Project Settings -> API -> Project API Keys -> anon / public)
const SUPABASE_ANON_KEY = 'sb_publishable_aLgRReU1KF9ZXww08kGvSg_TiFwxSxB';

// Database Table Name Constants
const DB_TABLES = {
  SCHEMES: 'schemes',
  BRANCHES: 'branches',
  STUDENTS: 'students',
  SUBJECTS: 'subjects',
  SEMESTER_RESULTS: 'semester_results',
  SUBJECT_RESULTS: 'subject_results'
};

// =============================================================================
// 2. CLIENT INITIALIZATION
// =============================================================================
let supabaseClient = null;

function isSupabaseConfigured() {
  return (
    Boolean(SUPABASE_URL) &&
    Boolean(SUPABASE_ANON_KEY) &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_PUBLISHABLE_KEY') &&
    !SUPABASE_ANON_KEY.includes('Use the publishable key') &&
    SUPABASE_ANON_KEY.length > 20
  );
}

if (typeof window !== 'undefined') {
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    if (isSupabaseConfigured()) {
      try {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('%c[Supabase] Client initialized successfully for https://utsfcffvkaqiizxdqxup.supabase.co', 'color: #059669; font-weight: bold;');
      } catch (err) {
        console.error('%c[Supabase] Client initialization failed:', 'color: #e11d48; font-weight: bold;', err.message);
      }
    } else {
      console.warn(
        '%c[Supabase] Project URL is set to https://utsfcffvkaqiizxdqxup.supabase.co, but Publishable Key is pending.\nPlease replace YOUR_SUPABASE_PUBLISHABLE_KEY in supabase.js with your Supabase anon/public key.',
        'color: #d97706; font-weight: bold;'
      );
    }
  } else {
    console.warn(
      '%c[Supabase] Supabase JS v2 CDN (@supabase/supabase-js) script not loaded before supabase.js.',
      'color: #d97706;'
    );
  }

  // Expose globally for application access
  window.supabaseClient = supabaseClient;
  window.DB_TABLES = DB_TABLES;
  window.isSupabaseConfigured = isSupabaseConfigured;
}

// =============================================================================
// 3. DATABASE CONNECTION TESTS: SCHEMES & BRANCHES TABLES
// =============================================================================

/**
 * Fetch and test the 'schemes' table
 * Displays detailed success or error message in browser console
 */
async function testFetchSchemes() {
  console.log('%c[Supabase] 1/2 Testing "schemes" table fetch...', 'color: #2563eb; font-weight: bold;');

  if (!supabaseClient) {
    console.error('%c[Supabase] Cannot fetch schemes: Supabase client is not initialized. Please configure your Publishable Key.', 'color: #e11d48;');
    return { success: false, error: 'Client not initialized' };
  }

  try {
    const { data, error, status } = await supabaseClient
      .from(DB_TABLES.SCHEMES)
      .select('*');

    if (error) {
      console.error(
        `%c[Supabase] ❌ Error fetching "schemes" table (HTTP ${status}):`,
        'color: #e11d48; font-weight: bold;',
        error.message
      );
      if (error.code === '42501' || error.message.includes('permission denied') || error.message.includes('policy')) {
        console.warn('%c[Supabase Hint] Row-Level Security (RLS) is active. Ensure a SELECT policy exists for table "schemes", or disable RLS for public read.', 'color: #d97706;');
      }
      return { success: false, error };
    }

    console.log(
      `%c[Supabase] ✅ "schemes" table fetched successfully! (${data ? data.length : 0} rows found)`,
      'color: #059669; font-weight: bold;'
    );
    if (data && data.length > 0) {
      console.table(data);
    } else {
      console.log('%c[Supabase] "schemes" table is currently empty.', 'color: #64748b;');
    }
    return { success: true, data };
  } catch (err) {
    console.error('%c[Supabase] ❌ Unexpected error fetching "schemes":', 'color: #e11d48;', err);
    return { success: false, error: err };
  }
}

/**
 * Fetch and test the 'branches' table
 * Displays detailed success or error message in browser console
 */
async function testFetchBranches() {
  console.log('%c[Supabase] 2/2 Testing "branches" table fetch...', 'color: #2563eb; font-weight: bold;');

  if (!supabaseClient) {
    console.error('%c[Supabase] Cannot fetch branches: Supabase client is not initialized. Please configure your Publishable Key.', 'color: #e11d48;');
    return { success: false, error: 'Client not initialized' };
  }

  try {
    const { data, error, status } = await supabaseClient
      .from(DB_TABLES.BRANCHES)
      .select('*');

    if (error) {
      console.error(
        `%c[Supabase] ❌ Error fetching "branches" table (HTTP ${status}):`,
        'color: #e11d48; font-weight: bold;',
        error.message
      );
      if (error.code === '42501' || error.message.includes('permission denied') || error.message.includes('policy')) {
        console.warn('%c[Supabase Hint] Row-Level Security (RLS) is active. Ensure a SELECT policy exists for table "branches", or disable RLS for public read.', 'color: #d97706;');
      }
      return { success: false, error };
    }

    console.log(
      `%c[Supabase] ✅ "branches" table fetched successfully! (${data ? data.length : 0} rows found)`,
      'color: #059669; font-weight: bold;'
    );
    if (data && data.length > 0) {
      console.table(data);
    } else {
      console.log('%c[Supabase] "branches" table is currently empty.', 'color: #64748b;');
    }
    return { success: true, data };
  } catch (err) {
    console.error('%c[Supabase] ❌ Unexpected error fetching "branches":', 'color: #e11d48;', err);
    return { success: false, error: err };
  }
}

/**
 * Master test function that runs both checks sequentially
 */
async function testSupabaseConnection() {
  console.group('%c[Supabase Connection Diagnostics]', 'color: #003366; font-size: 13px; font-weight: bold;');
  console.log(`Endpoint: ${SUPABASE_URL}`);

  if (!isSupabaseConfigured()) {
    console.warn('⚠️ Publishable Key is not yet entered in supabase.js.');
    console.log('To run this test, insert your Supabase anon key into SUPABASE_ANON_KEY in supabase.js, then call testSupabaseConnection() in the console.');
    console.groupEnd();
    return;
  }

  const schemesResult = await testFetchSchemes();
  const branchesResult = await testFetchBranches();

  if (schemesResult.success && branchesResult.success) {
    console.log('%c🎉 Supabase connection and tables verified successfully!', 'color: #059669; font-size: 12px; font-weight: bold;');
  } else {
    console.warn('%c⚠️ Connection test completed with one or more issues. Inspect errors above.', 'color: #d97706; font-weight: bold;');
  }
  console.groupEnd();
}

// Expose testing utilities to window
if (typeof window !== 'undefined') {
  window.testFetchSchemes = testFetchSchemes;
  window.testFetchBranches = testFetchBranches;
  window.testSupabaseConnection = testSupabaseConnection;

  // Auto-run connection test when page loads if credentials are configured
  window.addEventListener('DOMContentLoaded', () => {
    if (isSupabaseConfigured()) {
      testSupabaseConnection();
    }
  });
}

// =============================================================================
// 4. STUDENT AUTHENTICATION & PROFILE SERVICES
// =============================================================================

/**
 * Validates whether a value is a valid standard UUID string format.
 * Prevents string codes like "CS" or year numbers like "2022" from being passed to UUID columns.
 *
 * @param {any} str
 * @returns {boolean}
 */
function isValidUUID(str) {
  if (!str || typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str.trim()) ||
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str.trim());
}

/**
 * Resolves a branch identifier into the actual UUID from the 'branches' table.
 * If branchInput is already a valid UUID, returns it.
 * If branchInput is a branch code (e.g. "CS", "AI_DS", "EC"), queries the branches table.
 * Returns null if not a valid UUID and cannot be resolved, preventing PostgreSQL syntax errors.
 *
 * @param {string} branchInput - UUID or branch_code
 * @returns {Promise<string|null>} Actual branch UUID from branches table or null
 */
async function resolveBranchUUID(branchInput) {
  if (!branchInput) return null;
  const cleanStr = String(branchInput).trim();
  if (isValidUUID(cleanStr)) return cleanStr;
  if (!supabaseClient) return null;

  try {
    const code = cleanStr.toUpperCase();
    const { data, error } = await supabaseClient
      .from(DB_TABLES.BRANCHES)
      .select('id, branch_code')
      .or(`branch_code.eq.${code},branch_code.ilike.%${code}%`)
      .limit(1)
      .maybeSingle();

    if (!error && data?.id && isValidUUID(data.id)) {
      console.log(`[Supabase] Resolved branch code "${cleanStr}" to actual branches.id UUID: ${data.id}`);
      return data.id;
    }
  } catch (err) {
    console.warn('[Supabase] Branch UUID lookup warning:', err.message);
  }
  return null;
}

/**
 * Resolves a scheme identifier into the actual UUID from the 'schemes' table.
 * If schemeInput is already a valid UUID, returns it.
 * If schemeInput is a scheme year (e.g. 2022, 2021) or scheme name, queries the schemes table.
 * Returns null if not a valid UUID and cannot be resolved, preventing PostgreSQL syntax errors.
 *
 * @param {string|number} schemeInput - UUID, scheme_year or scheme_name
 * @returns {Promise<string|null>} Actual scheme UUID from schemes table or null
 */
async function resolveSchemeUUID(schemeInput) {
  if (!schemeInput) return null;
  const cleanStr = String(schemeInput).trim();
  if (isValidUUID(cleanStr)) return cleanStr;
  if (!supabaseClient) return null;

  try {
    const year = parseInt(cleanStr, 10);
    let query = supabaseClient.from(DB_TABLES.SCHEMES).select('id, scheme_year, scheme_name');
    if (!isNaN(year) && year > 1900 && year < 2100) {
      query = query.eq('scheme_year', year);
    } else {
      query = query.ilike('scheme_name', `%${cleanStr}%`);
    }

    const { data, error } = await query.limit(1).maybeSingle();
    if (!error && data?.id && isValidUUID(data.id)) {
      console.log(`[Supabase] Resolved scheme "${schemeInput}" to actual schemes.id UUID: ${data.id}`);
      return data.id;
    }
  } catch (err) {
    console.warn('[Supabase] Scheme UUID lookup warning:', err.message);
  }
  return null;
}

/**
 * Register a student using Supabase Authentication (supabaseClient.auth.signUp).
 * Ensures:
 * 1. scheme_id receives actual UUID from schemes table (not scheme year).
 * 2. branch_id receives actual UUID from branches table (not branch codes like 'CS' or 'AI_DS').
 * 3. Student particulars are stored in user_metadata for persistence across email confirmation.
 *
 * @param {Object} params
 * @param {string} params.email - Student's email address
 * @param {string} params.password - Account password (min 6 characters)
 * @param {string} params.studentName - Full student name as per VTU records
 * @param {string} params.usn - University Seat Number (e.g. 4MW21CS045)
 * @param {string} [params.schemeId] - UUID from schemes table (or scheme year)
 * @param {string} [params.branchId] - UUID from branches table (or branch code)
 * @returns {Promise<{ data: any, error: any, needsEmailConfirmation: boolean }>}
 */
async function signUpStudent({ email, password, studentName, usn, schemeId, branchId, mobileNumber }) {
  if (!supabaseClient) {
    throw new Error('Supabase client is not initialized. Please check credentials in supabase.js.');
  }

  const cleanEmail = (email || '').trim();
  const cleanUsn = (usn || '').trim().toUpperCase();
  const cleanName = (studentName || '').trim();
  const cleanMobile = (mobileNumber || '').trim();

  // Ensure scheme and branch are resolved to actual UUIDs
  const schemeUUID = await resolveSchemeUUID(schemeId);
  const branchUUID = await resolveBranchUUID(branchId);

  const portalRedirectUrl =
    typeof window !== 'undefined' &&
      window.location.protocol.startsWith('http')
      ? `${window.location.origin}/`
      : 'http://localhost:5173/';

  const { data, error } = await supabaseClient.auth.signUp({
    email: cleanEmail,
    password: password,
    options: {
      emailRedirectTo: portalRedirectUrl,
      data: {
        student_name: cleanName,
        usn: cleanUsn,
        mobile_number: cleanMobile || null,
        // Guaranteed valid UUID or null
        scheme_id: schemeUUID,
        branch_id: branchUUID,
        // Raw values stored as strings for user reference
        scheme_raw: schemeId || null,
        branch_raw: branchId || null
      }
    }
  });

  if (error) {
    return { data: null, error, needsEmailConfirmation: false };
  }

  // In Supabase, if email confirmation is turned ON, session will be null
  const needsEmailConfirmation = !data.session;

  // If email confirmation is disabled/auto-confirmed, session is present immediately
  if (data.session && data.user) {
    await createOrUpdateStudentProfile(data.user);
  }

  return { data, error: null, needsEmailConfirmation };
}

/**
 * Sign in a student with email and password
 */
async function signInStudent({ email, password }) {
  if (!supabaseClient) {
    throw new Error('Supabase client is not initialized.');
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: (email || '').trim(),
    password: password
  });

  if (error) return { data: null, error };

  if (data?.user) {
    await createOrUpdateStudentProfile(data.user);
  }

  return { data, error: null };
}

/**
 * Sign out current student session
 */
async function signOutStudent() {
  if (!supabaseClient) return;
  return await supabaseClient.auth.signOut();
}

/**
 * Create or sync student record in the 'students' table using the authenticated user's UUID.
 * Strictly respects RLS (auth.uid() = id).
 * Guarantees:
 * 1. student id receives the authenticated Supabase user's UUID (user.id).
 * 2. scheme_id receives the actual UUID from schemes table, never the scheme year.
 * 3. branch_id receives the actual UUID from branches table, never branch codes like 'CS' or 'AI_DS'.
 * 4. Never passes invalid non-UUID strings to PostgreSQL UUID columns.
 */
async function createOrUpdateStudentProfile(user, fallbackData = {}) {
  if (!supabaseClient || !user || !user.id) return null;

  // Requirement 4: Ensure student id receives the authenticated Supabase user's UUID
  if (!isValidUUID(user.id)) {
    console.error('[Supabase Profile] Error: user.id is not a valid UUID:', user.id);
    return null;
  }

  const metadata = user.user_metadata || {};
  const studentName = metadata.student_name || fallbackData.studentName || fallbackData.name || 'VTU Student';
  const usn = (metadata.usn || fallbackData.usn || '').toString().trim().toUpperCase();

  // Requirement 2 & 3: Ensure scheme_id and branch_id receive actual UUIDs, not year or code
  const rawScheme = metadata.scheme_id || metadata.scheme_raw || fallbackData.schemeId || null;
  const rawBranch = metadata.branch_id || metadata.branch_raw || fallbackData.branchId || null;

  const schemeUUID = await resolveSchemeUUID(rawScheme);
  const branchUUID = await resolveBranchUUID(rawBranch);

  const profilePayload = {
    id: user.id, // Authenticated Supabase user UUID
    student_name: studentName,
    usn: usn,
    scheme_id: schemeUUID && isValidUUID(schemeUUID) ? schemeUUID : null,
    branch_id: branchUUID && isValidUUID(branchUUID) ? branchUUID : null
  };

  console.log('[Supabase Profile] Upserting student record with verified UUIDs:', {
    id: profilePayload.id,
    student_name: profilePayload.student_name,
    usn: profilePayload.usn,
    scheme_id: profilePayload.scheme_id,
    branch_id: profilePayload.branch_id
  });

  try {
    const { data, error } = await supabaseClient
      .from(DB_TABLES.STUDENTS)
      .upsert(profilePayload, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      console.warn('[Supabase Profile Sync Warning]:', error.message);
      // If foreign key constraint failed because UUID doesn't exist in referenced table,
      // fallback to saving essential profile without the invalid FK so registration succeeds
      if (error.code === '23503' || error.message.includes('foreign key constraint')) {
        console.warn('[Supabase Profile Sync] Retrying profile creation with null foreign keys...');
        const safePayload = {
          id: user.id,
          student_name: studentName,
          usn: usn,
          scheme_id: null,
          branch_id: null
        };
        const retryResult = await supabaseClient
          .from(DB_TABLES.STUDENTS)
          .upsert(safePayload, { onConflict: 'id' })
          .select()
          .single();
        return retryResult.data || safePayload;
      }
      return profilePayload;
    }

    console.log('[Supabase Profile Sync] Profile synchronized successfully in "students" table');
    return data || profilePayload;
  } catch (err) {
    console.error('[Supabase Profile Sync Exception]:', err);
    return null;
  }
}

// =============================================================================
// 5. ACADEMIC RESULT PERSISTENCE & PRIVATE STORAGE (RLS-SCOPED)
// =============================================================================

async function saveVTUResultToSupabase(user, resultData) {
  if (!supabaseClient || !user?.id || !resultData) {
    return { saved: false, reason: 'no_session' };
  }

  try {
    // 1. Sync student profile with latest USN / name / scheme if available
    await createOrUpdateStudentProfile(user, {
      studentName: resultData.studentName,
      usn: resultData.usn,
      schemeId: resultData.scheme,
      branchId: resultData.branchCode || resultData.branch
    });

    const retrievedAt = new Date().toISOString();
    const sessionCode = resultData.resultSession?.code || resultData.sessionCode || 'VTU_PORTAL';
    const source = resultData.dataSource || 'vtu_live_portal';

    // 2. Fetch existing semester_results for this student to avoid duplicates
    const { data: existingSems } = await supabaseClient
      .from(DB_TABLES.SEMESTER_RESULTS)
      .select('id, semester')
      .eq('student_id', user.id);

    const existingMap = new Map((existingSems || []).map((r) => [Number(r.semester), r.id]));

    for (const sem of (resultData.semesters || [])) {
      const semNum = Number(sem.semester) || 1;
      const subjects = sem.subjects || [];
      const hasFail = subjects.some((s) => s.grade === 'F' || Number(s.gradePoints) === 0);
      const totalMarksObtained = subjects.reduce((acc, s) => acc + (Number(s.totalMarks) || 0), 0);

      const fullSemPayload = {
        student_id: user.id,
        semester: semNum,
        semester_name: sem.semesterLabel || `Semester ${semNum}`,
        sgpa: Number(sem.sgpa) || 0,
        credits: Number(sem.credits) || 0,
        total_marks: totalMarksObtained,
        result_status: hasFail ? 'Fail' : 'Pass',
        examination_session: sessionCode,
        result_source: source,
        retrieved_at: retrievedAt
      };

      let semResultId = existingMap.get(semNum) || null;
      if (semResultId) {
        const { error: updErr } = await supabaseClient
          .from(DB_TABLES.SEMESTER_RESULTS)
          .update(fullSemPayload)
          .eq('id', semResultId)
          .eq('student_id', user.id);
        if (updErr) {
          // Retry with minimal core columns if optional metadata columns differ
          await supabaseClient
            .from(DB_TABLES.SEMESTER_RESULTS)
            .update({
              semester_name: fullSemPayload.semester_name,
              sgpa: fullSemPayload.sgpa,
              result_status: fullSemPayload.result_status
            })
            .eq('id', semResultId)
            .eq('student_id', user.id);
        }
      } else {
        let { data: inserted, error: insErr } = await supabaseClient
          .from(DB_TABLES.SEMESTER_RESULTS)
          .insert(fullSemPayload)
          .select('id')
          .single();
        if (insErr) {
          const retry = await supabaseClient
            .from(DB_TABLES.SEMESTER_RESULTS)
            .insert({
              student_id: user.id,
              semester: semNum,
              semester_name: fullSemPayload.semester_name,
              sgpa: fullSemPayload.sgpa,
              result_status: fullSemPayload.result_status
            })
            .select('id')
            .single();
          inserted = retry.data;
        }
        semResultId = inserted?.id || null;
      }

      if (semResultId && subjects.length > 0) {
        // Replace subject_results for this semester_result_id
        await supabaseClient
          .from(DB_TABLES.SUBJECT_RESULTS)
          .delete()
          .eq('semester_result_id', semResultId);

        const subjectRows = subjects.map((sub) => {
          const total = Number(sub.totalMarks) || ((Number(sub.cieMarks) || 0) + (Number(sub.seeMarks) || 0));
          const isPass = sub.grade !== 'F' && Number(sub.gradePoints) > 0;
          return {
            semester_result_id: semResultId,
            student_id: user.id,
            subject_code: String(sub.code || '').toUpperCase(),
            subject_name: String(sub.name || sub.code || 'Subject'),
            credits: Number(sub.credits) || 0,
            internal_marks: Number(sub.cieMarks ?? sub.internalMarks ?? 0),
            external_marks: Number(sub.seeMarks ?? sub.externalMarks ?? 0),
            total_marks: total,
            grade: sub.grade || 'P',
            grade_points: Number(sub.gradePoints) || 0,
            is_passed: isPass
          };
        });

        await supabaseClient.from(DB_TABLES.SUBJECT_RESULTS).insert(subjectRows);
      }
    }

    return { saved: true };
  } catch (err) {
    console.warn('[Supabase] Result persistence warning:', err.message);
    return { saved: false, error: err.message };
  }
}

async function fetchStudentDashboardRecords(user) {
  if (!supabaseClient || !user?.id) return null;

  try {
    const [{ data: studentRow }, { data: semRows, error: semErr }] = await Promise.all([
      supabaseClient.from(DB_TABLES.STUDENTS).select('*').eq('id', user.id).maybeSingle(),
      supabaseClient.from(DB_TABLES.SEMESTER_RESULTS).select('*').eq('student_id', user.id).order('semester', { ascending: true })
    ]);

    if (semErr) throw semErr;

    let scheme = null;
    let branch = null;
    const schemeId = studentRow?.scheme_id || user.user_metadata?.scheme_id || null;
    const branchId = studentRow?.branch_id || user.user_metadata?.branch_id || null;

    if (schemeId && isValidUUID(schemeId)) {
      const { data } = await supabaseClient.from(DB_TABLES.SCHEMES).select('id, scheme_name, scheme_year').eq('id', schemeId).maybeSingle();
      scheme = data;
    }
    if (branchId && isValidUUID(branchId)) {
      const { data } = await supabaseClient.from(DB_TABLES.BRANCHES).select('id, branch_code, branch_name').eq('id', branchId).maybeSingle();
      branch = data;
    }

    const semIds = (semRows || []).map((s) => s.id).filter(Boolean);
    let subjRows = [];
    if (semIds.length > 0) {
      const { data } = await supabaseClient
        .from(DB_TABLES.SUBJECT_RESULTS)
        .select('*')
        .in('semester_result_id', semIds);
      subjRows = data || [];
    }

    return {
      profile: {
        id: user.id,
        email: user.email || '',
        studentName: studentRow?.student_name || user.user_metadata?.student_name || 'VTU Student',
        usn: (studentRow?.usn || user.user_metadata?.usn || '').toUpperCase(),
        schemeYear: scheme?.scheme_year ? String(scheme.scheme_year) : (user.user_metadata?.scheme_raw || '2022'),
        schemeName: scheme?.scheme_name || (scheme?.scheme_year ? `${scheme.scheme_year} Scheme` : 'VTU CBCS Scheme'),
        branchCode: branch?.branch_code || '',
        branchName: branch?.branch_name || ''
      },
      semesters: (semRows || []).map((sem) => ({
        id: sem.id,
        semester: Number(sem.semester),
        semesterLabel: sem.semester_name || `Semester ${sem.semester}`,
        sgpa: Number(sem.sgpa) || 0,
        credits: Number(sem.credits) || 0,
        examinationSession: sem.examination_session || '',
        resultSource: sem.result_source || 'supabase',
        retrievedAt: sem.retrieved_at || sem.created_at || null,
        subjects: subjRows
          .filter((sub) => sub.semester_result_id === sem.id)
          .map((sub) => ({
            code: sub.subject_code || sub.code || '',
            name: sub.subject_name || sub.name || '',
            credits: Number(sub.credits) || 0,
            cieMarks: Number(sub.internal_marks ?? 0),
            seeMarks: Number(sub.external_marks ?? 0),
            totalMarks: Number(sub.total_marks ?? 0),
            grade: sub.grade || 'P',
            gradePoints: Number(sub.grade_points ?? 0),
            isPassed: typeof sub.is_passed === 'boolean' ? sub.is_passed : Number(sub.grade_points) > 0
          }))
      }))
    };
  } catch (err) {
    console.warn('[Supabase] Dashboard load warning:', err.message);
    return null;
  }
}

async function uploadResultPdfToStorage(user, file) {
  if (!supabaseClient || !user?.id || !file) return { uploaded: false };
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${user.id}/${Date.now()}_${safeName}`;
    const { data, error } = await supabaseClient.storage
      .from('result-pdfs')
      .upload(storagePath, file, { contentType: 'application/pdf', upsert: false });
    if (error) {
      console.warn('[Supabase Storage] PDF upload warning:', error.message);
      return { uploaded: false, error: error.message };
    }
    return { uploaded: true, path: data?.path || storagePath };
  } catch (err) {
    return { uploaded: false, error: err.message };
  }
}

// Expose Auth & Academic services to window
if (typeof window !== 'undefined') {
  window.isValidUUID = isValidUUID;
  window.resolveBranchUUID = resolveBranchUUID;
  window.resolveSchemeUUID = resolveSchemeUUID;
  window.signUpStudent = signUpStudent;
  window.signInStudent = signInStudent;
  window.signOutStudent = signOutStudent;
  window.createOrUpdateStudentProfile = createOrUpdateStudentProfile;
  window.saveVTUResultToSupabase = saveVTUResultToSupabase;
  window.fetchStudentDashboardRecords = fetchStudentDashboardRecords;
  window.uploadResultPdfToStorage = uploadResultPdfToStorage;

  // Automatically handle email confirmation callback & session profile creation
  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user) {
        console.log('[Supabase Auth Callback] Email confirmation session established:', session.user.id);
        const profile = await createOrUpdateStudentProfile(session.user);

        // Notify any page listeners that the student is confirmed and signed in
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('supabase:confirmed', {
            detail: { user: session.user, session, profile }
          }));

          // Clean URL hash if it contains auth tokens (e.g. #access_token=...&type=signup)
          if (window.location.hash && (window.location.hash.includes('access_token') || window.location.hash.includes('type='))) {
            const cleanUrl = window.location.origin + window.location.pathname + window.location.search;
            window.history.replaceState(null, document.title, cleanUrl);
          }
        }
      }
    });

    supabaseClient.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        await createOrUpdateStudentProfile(session.user);
      }
    });
  }
}
