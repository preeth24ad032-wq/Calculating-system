import https from 'https';
import crypto from 'crypto';
import * as cheerio from 'cheerio';
import { getSyllabus } from './academicEngine.js';
import { getGradeFromMarks } from './calculator.js';

const VTU_BASE_URL = 'https://results.vtu.ac.in';
const CAPTCHA_SESSION_TTL_MS = 5 * 60 * 1000; // 5 minutes
const captchaSessionStore = new Map();

function pruneExpiredCaptchaSessions() {
  const now = Date.now();
  for (const [id, entry] of captchaSessionStore.entries()) {
    if (now - entry.createdAt > CAPTCHA_SESSION_TTL_MS) {
      captchaSessionStore.delete(id);
    }
  }
}

// Use an HTTPS agent that accepts VTU's leaf certificate
const httpsAgent = new https.Agent({
  rejectUnauthorized: false
});

/**
 * Standard active examination sessions on results.vtu.ac.in
 */
export const VTU_EXAM_SESSIONS = [
  {
    code: 'ODEN26cbcs',
    title: 'November 2026 ODE Examination',
    path: '/ODEN26cbcs/index.php',
    postUrl: 'ODEN26cbcs/resultpage.php',
    isReval: false
  },
  {
    code: 'MakeUpEcbcs25',
    title: 'Makeup Examination 2025 [Updated]',
    path: '/MakeUpEcbcs25/index.php',
    postUrl: 'MakeUpEcbcs25/resultpage.php',
    isReval: false
  },
  {
    code: 'MJ26cbcs',
    title: 'May / June 2026 Examination (CBCS Regular)',
    path: 'MJ26cbcs/index.php',
    postUrl: 'MJ26cbcs/resultpage.php',
    isReval: false
  },
  {
    code: 'MJ26rvcbcs',
    title: 'May / June 2026 Examination (CBCS Revaluation - RV)',
    path: 'MJ26rvcbcs/index.php',
    postUrl: 'MJ26rvcbcs/resultpage.php',
    isReval: true
  },
  {
    code: 'SME26cbcs',
    title: 'Summer / Makeup 2026 Examination (CBCS)',
    path: 'SME26cbcs/index.php',
    postUrl: 'SME26cbcs/resultpage.php',
    isReval: false
  },
  {
    code: 'SplJcbcs25',
    title: 'January-2025 Special Examination',
    path: '/SplJcbcs25/index.php',
    postUrl: 'SplJcbcs25/resultpage.php',
    isReval: false
  },
  {
    code: 'MakeUpEcbcs24',
    title: 'Updated Makeup Exam [B.E] June/July-2024 Examination',
    path: '/MakeUpEcbcs24/index.php',
    postUrl: 'MakeUpEcbcs24/resultpage.php',
    isReval: false
  }
];

/**
 * Merge Set-Cookie headers into a Map<cookieName, cookieValue>
 */
function mergeSetCookies(cookieMap, setCookieHeaders = []) {
  const list = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
  for (const raw of list) {
    if (!raw || typeof raw !== 'string') continue;
    const firstPart = raw.split(';')[0].trim();
    const eqIdx = firstPart.indexOf('=');
    if (eqIdx > 0) {
      const name = firstPart.slice(0, eqIdx).trim();
      const val = firstPart.slice(eqIdx + 1).trim();
      cookieMap.set(name, val);
    }
  }
}

function serializeCookies(cookieMap) {
  return [...cookieMap.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
}

/**
 * Helper to make HTTPS requests with VTU custom agent and redirect/cookie support
 */
function request(options, postData = null, maxRedirects = 3) {
  return new Promise((resolve, reject) => {
    const cookieJar = new Map();
    if (options.headers?.Cookie) {
      options.headers.Cookie.split(';').forEach((part) => {
        const idx = part.indexOf('=');
        if (idx > 0) {
          cookieJar.set(part.slice(0, idx).trim(), part.slice(idx + 1).trim());
        }
      });
    }

    const doRequest = (reqOpts, body, redirectsLeft) => {
      const headers = { ...(reqOpts.headers || {}) };
      if (cookieJar.size > 0) {
        headers.Cookie = serializeCookies(cookieJar);
      }

      const req = https.request({ ...reqOpts, headers, agent: httpsAgent }, (res) => {
        if (res.headers['set-cookie']) {
          mergeSetCookies(cookieJar, res.headers['set-cookie']);
        }

        const isRedirect = [301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location;
        if (isRedirect && redirectsLeft > 0) {
          res.resume();
          const nextUrl = new URL(res.headers.location, `https://${reqOpts.hostname}${reqOpts.path}`);
          const nextMethod = res.statusCode === 303 || (reqOpts.method === 'POST' && [301, 302].includes(res.statusCode))
            ? 'GET'
            : reqOpts.method;
          const nextHeaders = { ...headers };
          if (nextMethod === 'GET') {
            delete nextHeaders['Content-Type'];
            delete nextHeaders['Content-Length'];
          }
          return doRequest(
            {
              hostname: nextUrl.hostname,
              path: `${nextUrl.pathname}${nextUrl.search}`,
              method: nextMethod,
              headers: nextHeaders
            },
            nextMethod === 'GET' ? null : body,
            redirectsLeft - 1
          );
        }

        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            cookies: serializeCookies(cookieJar),
            cookieMap: cookieJar,
            data: buf,
            body: buf.toString('utf-8')
          });
        });
      });

      req.setTimeout(12000, () => {
        req.destroy(new Error('Connection to VTU results server timed out'));
      });

      req.on('error', reject);
      if (body) {
        req.write(body);
      }
      req.end();
    };

    doRequest(options, postData, maxRedirects);
  });
}

function parseSubjectCells(cells, { scheme, branch, semester, isRevalued }) {
  const codePattern = /^[0-9]{2}[A-Z]{2,6}[0-9]{1,3}[A-Z]?$/i;
  const codeIndex = cells.findIndex((cell) => codePattern.test(cell));
  if (codeIndex < 0 || cells.length < codeIndex + 5) return null;

  const code = cells[codeIndex].toUpperCase();
  const name = cells[codeIndex + 1] || code;
  const cie = parseInt(cells[codeIndex + 2], 10) || 0;
  const see = parseInt(cells[codeIndex + 3], 10) || 0;
  const parsedTotal = parseInt(cells[codeIndex + 4], 10);
  const total = Number.isNaN(parsedTotal) ? cie + see : parsedTotal;
  const result = (cells[codeIndex + 5] || (total >= 40 ? 'P' : 'F')).trim().toUpperCase();
  const gradeInfo = getGradeFromMarks(total, scheme);
  const isFail = /^(F|AB|FAIL)$/i.test(result) || gradeInfo.points === 0;
  const syllabusSubject = getSyllabus(scheme, branch, semester)
    .find((subject) => subject.code.toUpperCase() === code);
  const credits = syllabusSubject?.credits ?? (/lab|laboratory|project/i.test(name)
    ? (/project/i.test(name) ? 4 : 1.5)
    : 3);

  return {
    code,
    name,
    credits,
    cieMarks: cie,
    seeMarks: see,
    totalMarks: total,
    grade: isFail ? 'F' : gradeInfo.letter,
    gradePoints: isFail ? 0 : gradeInfo.points,
    result,
    isRevalued
  };
}

let cachedSessions = null;
let lastSessionsFetchTime = 0;
const SESSIONS_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

/**
 * Get available VTU Exam Sessions (with in-memory cache)
 */
export async function getAvailableSessions({ forceRefresh = false } = {}) {
  if (!forceRefresh && cachedSessions && (Date.now() - lastSessionsFetchTime < SESSIONS_CACHE_TTL)) {
    return cachedSessions;
  }

  try {
    const res = await request({
      hostname: 'results.vtu.ac.in',
      path: '/',
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (res.statusCode === 200) {
      const $ = cheerio.load(res.body);
      const liveSessions = [];
      const seenSessionCodes = new Set();

      $('div[onclick*="window.open"]').each((_, el) => {
        const onclick = $(el).attr('onclick') || '';
        const match = onclick.match(/window\.open\(['"]([^'"]+)['"]/i);
        if (match) {
          const rawPath = match[1].trim();
          const title = $(el).text().replace(/\s+/g, ' ').trim();
          if (title && rawPath) {
            const sessionUrl = new URL(rawPath, VTU_BASE_URL);
            if (sessionUrl.origin !== VTU_BASE_URL || !sessionUrl.pathname.endsWith('/index.php')) return;
            const cleanCode = sessionUrl.pathname.replace(/\/index\.php$/, '').replace(/^\/+/, '');
            if (seenSessionCodes.has(cleanCode)) return;
            seenSessionCodes.add(cleanCode);
            liveSessions.push({
              code: cleanCode,
              title: title.substring(0, 100),
              path: `${sessionUrl.pathname}${sessionUrl.search}`,
              postUrl: `${cleanCode}/resultpage.php`,
              isReval: /reval|rv/i.test(title) || /rv/i.test(cleanCode)
            });
          }
        }
      });

      if (liveSessions.length > 0) {
        cachedSessions = liveSessions;
        lastSessionsFetchTime = Date.now();
        return liveSessions;
      }
    }
  } catch (err) {
    console.warn('Live session discovery failed, using fallback list:', err.message);
  }

  cachedSessions = VTU_EXAM_SESSIONS;
  lastSessionsFetchTime = Date.now();
  return VTU_EXAM_SESSIONS;
}

async function getSessionByCode(sessionCode) {
  const sessions = await getAvailableSessions();
  const match = sessions.find((session) => session.code === sessionCode);
  if (match) return match;

  const fallbackMatch = VTU_EXAM_SESSIONS.find((session) => session.code === sessionCode);
  if (fallbackMatch) return fallbackMatch;

  return {
    code: sessionCode,
    path: `${sessionCode}/index.php`,
    postUrl: `${sessionCode}/resultpage.php`,
    title: sessionCode
  };
}

/**
 * Fetch live session cookies, CSRF token, and Captcha Image from results.vtu.ac.in
 */
export async function getLiveCaptcha(sessionCode = 'MJ26cbcs') {
  try {
    const session = await getSessionByCode(sessionCode);

    const entryPath = session.path.startsWith('/') ? session.path : `/${session.path}`;

    // 1. Fetch exam form page to get session cookie and CSRF token
    const pageRes = await request({
      hostname: 'results.vtu.ac.in',
      path: entryPath,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      }
    });

    if (pageRes.statusCode >= 400) {
      throw new Error(`VTU Server returned HTTP ${pageRes.statusCode}`);
    }

    const html = pageRes.body;
    const $ = cheerio.load(html);
    const token =
      $('input[name="Token"], input[name="token"], input#Token').attr('value') ||
      html.match(/name=["']Token["'][^>]*value=["']([^"']*)["']/i)?.[1] ||
      html.match(/value=["']([^"']*)["'][^>]*name=["']Token["']/i)?.[1] ||
      '';

    const rawCaptchaSrc =
      $('img[src*="captcha"]').attr('src') ||
      html.match(/src=["']([^"']*vtu_captcha\.php[^"']*)["']/i)?.[1] ||
      '/captcha/vtu_captcha.php';
    const resolvedCaptchaUrl = new URL(rawCaptchaSrc, `https://results.vtu.ac.in${entryPath}`);
    const captchaUrl = `${resolvedCaptchaUrl.pathname}${resolvedCaptchaUrl.search}`;

    const pageCookieHeader = pageRes.cookies || (pageRes.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');

    // 2. Fetch the CAPTCHA image using the exact session cookie
    const imgRes = await request({
      hostname: 'results.vtu.ac.in',
      path: captchaUrl,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Cookie': pageCookieHeader,
        'Referer': `https://results.vtu.ac.in${entryPath}`
      }
    });

    if (imgRes.statusCode >= 400) {
      throw new Error(`VTU CAPTCHA endpoint returned HTTP ${imgRes.statusCode}.`);
    }

    // Preserve any session cookie set or rotated by the CAPTCHA endpoint
    const cookieHeader = imgRes.cookies || pageCookieHeader;

    // Detect content type — VTU may return GIF, JPEG, PNG or octet-stream
    const contentType = imgRes.headers['content-type'] || '';
    const imgMime = contentType.split(';')[0].trim().toLowerCase() || 'image/png';

    if (imgMime.includes('text/html') || imgMime.includes('text/plain') || imgMime.includes('application/json')) {
      throw new Error('VTU returned an HTML/text response instead of a CAPTCHA image. Please retry.');
    }

    // If image is suspiciously small (< 200 bytes) it is likely an error page, not a real CAPTCHA
    if (imgRes.data.length < 200) {
      throw new Error(`VTU returned an invalid CAPTCHA image (${imgRes.data.length} bytes). The portal may be temporarily unavailable.`);
    }

    const finalMime = imgMime.startsWith('image/') ? imgMime : 'image/png';
    const base64Image = `data:${finalMime};base64,${imgRes.data.toString('base64')}`;

    const formAction = $('form').attr('action');
    const resolvedPostUrl = formAction
      ? new URL(formAction, `https://results.vtu.ac.in${entryPath}`).pathname
      : (session.postUrl.startsWith('/') ? session.postUrl : `/${session.postUrl}`);

    pruneExpiredCaptchaSessions();
    const captchaId = crypto.randomUUID();
    captchaSessionStore.set(captchaId, {
      sessionCode: session.code,
      sessionTitle: session.title,
      entryPath,
      postUrl: resolvedPostUrl,
      cookie: cookieHeader,
      token,
      createdAt: Date.now(),
      used: false
    });

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[VTU Captcha] ID: ${captchaId.slice(0, 8)}, Image size: ${imgRes.data.length} bytes, mime: ${finalMime}, cookie: ${cookieHeader ? 'yes' : 'no'}, token: ${token ? 'yes' : '(empty)'}`);
    }

    return {
      success: true,
      captchaId,
      sessionCode: session.code,
      sessionTitle: session.title,
      entryPath,
      cookie: cookieHeader,
      token,
      captchaImage: base64Image
    };
  } catch (error) {
    console.error('getLiveCaptcha error:', error);
    return {
      success: false,
      error: error.message || 'Failed to connect to VTU Results Portal'
    };
  }
}

/**
 * Submit USN and Captcha to results.vtu.ac.in to scrape real marks
 */
export async function scrapeVTUResult({
  usn,
  captchacode,
  captchaId,
  token,
  cookie,
  sessionCode = 'MJ26cbcs',
  scheme = '2021',
  branch = 'CS'
}) {
  const cleanUsn = (usn || '').trim().toUpperCase();
  const cleanCaptcha = (captchacode || '').trim();

  if (!cleanUsn) {
    return { success: false, error: 'USN is required' };
  }
  if (!cleanCaptcha) {
    return { success: false, error: 'Captcha code is required' };
  }

  let effectiveCookie = cookie;
  let effectiveToken = token;
  let effectivePostPath = null;

  if (captchaId) {
    pruneExpiredCaptchaSessions();
    const stored = captchaSessionStore.get(captchaId);
    if (!stored) {
      return {
        success: false,
        reason: 'expired_captcha',
        error: 'CAPTCHA session has expired. Please refresh the CAPTCHA and try again.'
      };
    }
    if (stored.used) {
      return {
        success: false,
        reason: 'expired_captcha',
        error: 'This CAPTCHA has already been submitted. Please refresh the CAPTCHA and enter the new code.'
      };
    }
    if (stored.sessionCode !== sessionCode) {
      return {
        success: false,
        reason: 'session_mismatch',
        error: 'Examination session changed after CAPTCHA was loaded. Please refresh the CAPTCHA.'
      };
    }
    stored.used = true;
    effectiveCookie = stored.cookie;
    effectiveToken = stored.token;
    effectivePostPath = stored.postUrl;
  }

  if (!effectiveCookie) {
    return {
      success: false,
      reason: 'invalid_captcha',
      error: 'CAPTCHA session expired or missing. Please refresh the CAPTCHA and try again.'
    };
  }

  try {
    const session = await getSessionByCode(sessionCode);

    const postPath = effectivePostPath || (session.postUrl.startsWith('/') ? session.postUrl : `/${session.postUrl}`);
    const refererPath = session.path.startsWith('/') ? session.path : `/${session.path}`;

    // VTU uses js_token as a honeypot field which must be empty string in real browser forms
    const postBody = new URLSearchParams({
      js_token: '',
      Token: effectiveToken || '',
      lns: cleanUsn,
      captchacode: cleanCaptcha
    }).toString();

    const response = await request(
      {
        hostname: 'results.vtu.ac.in',
        path: postPath,
        method: 'POST',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Origin': 'https://results.vtu.ac.in',
          'Referer': `https://results.vtu.ac.in${refererPath}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(postBody),
          'Cookie': effectiveCookie || '',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'same-origin',
          'Sec-Fetch-User': '?1',
          'Upgrade-Insecure-Requests': '1'
        }
      },
      postBody
    );

    const html = response.body;

    // Debug: log a snippet to help diagnose unexpected responses
    if (process.env.NODE_ENV !== 'production') {
      console.log('[VTU Scraper] Response HTTP status:', response.statusCode);
      console.log('[VTU Scraper] Response snippet (first 400 chars):', html.substring(0, 400).replace(/\s+/g, ' '));
    }

    // Check for CAPTCHA failure — VTU may use various error strings
    if (
      /invalid\s*captcha|wrong\s*captcha|captcha\s*(is\s*not\s*valid|does\s*not\s*match|error|expired)/i.test(html) ||
      // If VTU redirects back to index with no result body, response is very short
      (html.trim().length < 500 && response.statusCode >= 200 && response.statusCode < 400 && !html.includes('Student Name'))
    ) {
      return {
        success: false,
        reason: 'invalid_captcha',
        error: 'Invalid Captcha Code entered. Please refresh and type the characters shown in the image exactly.'
      };
    }

    // Check for Not Found or Results Not Published
    if (
      html.includes('University Seat Number is not available') ||
      html.includes('not yet published') ||
      html.includes('Result Not Available')
    ) {
      return {
        success: false,
        reason: 'not_found',
        error: `Results for USN ${cleanUsn} are not available or not yet published in ${session.title || sessionCode}.`
      };
    }

    // Parse VTU Result Marks Card HTML
    const $ = cheerio.load(html);

    // Extract student name
    let studentName = '';
    $('td').each((_, el) => {
      const text = $(el).text().trim();
      if (/Student Name/i.test(text)) {
        const next = $(el).next().text().trim().replace(/^:\s*/, '');
        if (next) studentName = next;
      }
    });

    // Extract semester
    let semester = 1;
    $('td').each((_, el) => {
      const text = $(el).text().trim();
      if (/Semester/i.test(text)) {
        const next = $(el).next().text().trim().replace(/^:\s*/, '');
        const num = parseInt(next, 10);
        if (!isNaN(num) && num >= 1 && num <= 8) semester = num;
      }
    });

    const subjects = [];
    const isRevalued = session.isReval || /rv/i.test(sessionCode);

    // Parse subjects from table rows
    $('table tr').each((_, tr) => {
      const cells = $(tr)
        .find('td')
        .map((_, td) => $(td).text().trim())
        .get();
      const subject = parseSubjectCells(cells, { scheme, branch, semester, isRevalued });
      if (subject) subjects.push(subject);
    });

    // Also support divTable if rendered that way
    if (subjects.length === 0) {
      $('.divTableRow').each((_, row) => {
        const cells = $(row)
          .find('.divTableCell')
          .map((_, c) => $(c).text().trim())
          .get();
        const subject = parseSubjectCells(cells, { scheme, branch, semester, isRevalued });
        if (subject) subjects.push(subject);
      });
    }

    if (subjects.length > 0) {
      return {
        success: true,
        source: 'vtu_live_portal',
        sessionCode: session.code,
        sessionTitle: session.title,
        data: {
          usn: cleanUsn,
          studentName: studentName || 'VTU Verified Student',
          semester,
          subjects,
          isRevalued: session.isReval
        }
      };
    }

    return {
      success: false,
      reason: 'parse_error',
      error: 'Could not extract marks card table from the portal response. The page structure may have changed.'
    };
  } catch (error) {
    console.error('scrapeVTUResult error:', error);
    return {
      success: false,
      error: error.message || 'Network error while scraping VTU portal'
    };
  }
}

/**
 * General check / legacy fallback
 */
export async function fetchFromVTUPortal(usn) {
  try {
    const cleanUsn = usn.trim().toUpperCase();
    const res = await request({
      hostname: 'results.vtu.ac.in',
      path: '/',
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (res.statusCode === 200) {
      return {
        success: false,
        reason: 'portal_captcha_protected',
        message: 'VTU results portal is live and protected with security CAPTCHA.',
        portalLive: true
      };
    }

    return {
      success: false,
      reason: 'portal_offline',
      message: 'VTU results server is temporarily unreachable.'
    };
  } catch (error) {
    return {
      success: false,
      reason: 'portal_offline',
      message: error.message || 'VTU results server is temporarily unreachable.'
    };
  }
}
