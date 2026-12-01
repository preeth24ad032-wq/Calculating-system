import React, { useState } from 'react';
import { Loader2, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export default function StudentLoginView({ onLoginSuccess, onNavigatePage }) {
  const [identifier, setIdentifier] = useState(() => localStorage.getItem('vtu_remembered_login') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('vtu_remembered_login')));
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResetMessage(null);

    const rawId = identifier.trim();
    if (!rawId || !password) {
      setError('Please enter your registered email address and password.');
      return;
    }

    if (!window.supabaseClient) {
      setError('Authentication service is not initialized. Please refresh the page.');
      return;
    }

    let loginEmail = rawId;
    // If user typed a VTU USN instead of email, guide them clearly
    if (!rawId.includes('@')) {
      if (/^[1-4][A-Z]{2}[0-9]{2}[A-Z]{2,4}[0-9]{2,3}$/i.test(rawId)) {
        setError('Please sign in using your registered Email Address (for security, USN-only lookup is not exposed before authentication).');
      } else {
        setError('Please enter a valid registered Email Address.');
      }
      return;
    }

    setSubmitting(true);
    try {
      const result = typeof window.signInStudent === 'function'
        ? await window.signInStudent({ email: loginEmail, password })
        : await window.supabaseClient.auth.signInWithPassword({ email: loginEmail, password });

      if (result.error) {
        const msg = /email not confirmed/i.test(result.error.message || '')
          ? 'Your email is not confirmed yet. Please click the verification link sent to your inbox before signing in.'
          : result.error.message || 'Invalid login credentials.';
        setError(msg);
        return;
      }

      if (rememberMe) {
        localStorage.setItem('vtu_remembered_login', loginEmail);
      } else {
        localStorage.removeItem('vtu_remembered_login');
      }

      if (result.data?.user) {
        onLoginSuccess?.(result.data.user);
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError(null);
    setResetMessage(null);
    const cleanEmail = identifier.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter your registered Email Address to receive a password reset link.');
      return;
    }
    if (!window.supabaseClient) {
      setError('Authentication service is not initialized.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: resetErr } = await window.supabaseClient.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/`
      });
      if (resetErr) throw resetErr;
      setResetMessage(`Password reset instructions have been sent to ${cleanEmail}.`);
    } catch (err) {
      setError(err.message || 'Unable to send password reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 max-w-md mx-auto px-4 py-10">
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header flex items-center justify-between">
          <span>{resetMode ? 'Reset Student Password' : 'Student Portal Login'}</span>
          <span className="text-[11px] font-normal text-[#495057]">Authenticated Access</span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#dee2e6]">
            <img src="/vtu-logo.png" alt="VTU Logo" className="w-10 h-10 object-contain flex-shrink-0" />
            <div>
              <h2
                className="text-base font-bold text-[#003366] uppercase"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                Candidate Sign In
              </h2>
              <p className="text-xs text-[#6c757d]">
                Access your private SGPA, CGPA, and semester marks dashboard.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-[#f8d7da] border border-[#f5c6cb] text-[#721c24] rounded-[2px] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetMessage && (
            <div className="mb-4 p-3 bg-[#d1e7dd] border border-[#badbcc] text-[#0f5132] rounded-[2px] text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{resetMessage}</span>
            </div>
          )}

          {resetMode ? (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Registered Email Address <span className="text-[#dc3545]">*</span>
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="student@example.com"
                  required
                  className="vtu-input"
                />
              </div>

              <div className="flex items-center gap-3">
                <button type="submit" disabled={submitting} className="vtu-btn-primary flex items-center gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Send Reset Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError(null);
                    setResetMessage(null);
                  }}
                  className="vtu-btn-secondary"
                >
                  Back to Login
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="portal-login-email" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Email Address (or USN) <span className="text-[#dc3545]">*</span>
                </label>
                <input
                  id="portal-login-email"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="student@example.com"
                  required
                  autoComplete="email"
                  className="vtu-input"
                />
              </div>

              <div>
                <label htmlFor="portal-login-password" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Password <span className="text-[#dc3545]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="portal-login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="vtu-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#003366] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#495057]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#003366]"
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setError(null);
                  }}
                  className="text-[#003366] font-semibold hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full vtu-btn-primary flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Authenticating...' : 'LOGIN'}</span>
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-[#dee2e6] text-center text-xs text-[#495057]">
            New student?{' '}
            <a
              href="./rege.html"
              className="text-[#003366] font-bold hover:underline"
            >
              Register for a Student Account →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
