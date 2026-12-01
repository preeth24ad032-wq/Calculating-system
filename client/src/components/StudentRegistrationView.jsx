import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function StudentRegistrationView({ onNavigatePage }) {
  const [fullName, setFullName] = useState('');
  const [usn, setUsn] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [schemeId, setSchemeId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [schemes, setSchemes] = useState([]);
  const [branches, setBranches] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const loadMetadata = async () => {
      if (!window.supabaseClient) return;
      try {
        const [{ data: schemeRows }, { data: branchRows }] = await Promise.all([
          window.supabaseClient.from('schemes').select('id, scheme_name, scheme_year').order('scheme_year', { ascending: false }),
          window.supabaseClient.from('branches').select('id, branch_code, branch_name').order('branch_name', { ascending: true })
        ]);
        if (schemeRows?.length) setSchemes(schemeRows);
        if (branchRows?.length) setBranches(branchRows);
      } catch (err) {
        console.warn('[Registration] Could not load schemes/branches:', err);
      }
    };
    loadMetadata();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const cleanName = fullName.trim();
    const cleanUsn = usn.trim().toUpperCase();
    const cleanEmail = email.trim();
    const cleanMobile = mobileNumber.trim();

    if (!cleanName || !cleanUsn || !cleanEmail || !cleanMobile || !password || !confirmPassword) {
      setError('Please complete all required registration fields.');
      return;
    }

    if (!/^[1-4][A-Z]{2}[0-9]{2}[A-Z]{2,4}[0-9]{2,3}$/i.test(cleanUsn)) {
      setError('Invalid VTU USN format. Example: 4MW21CS045 or 4MW22AIM01.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter both password fields.');
      return;
    }

    if (!window.supabaseClient) {
      setError('Authentication service is not initialized. Please refresh the page.');
      return;
    }

    setSubmitting(true);
    try {
      // Check for duplicate USN in students table if readable
      const { data: existingUsn } = await window.supabaseClient
        .from('students')
        .select('id')
        .eq('usn', cleanUsn)
        .maybeSingle();

      if (existingUsn) {
        setError(`A student account with USN ${cleanUsn} is already registered. Please log in.`);
        setSubmitting(false);
        return;
      }

      const result = typeof window.signUpStudent === 'function'
        ? await window.signUpStudent({
            email: cleanEmail,
            password,
            studentName: cleanName,
            usn: cleanUsn,
            schemeId: schemeId || null,
            branchId: branchId || null,
            mobileNumber: cleanMobile
          })
        : await window.supabaseClient.auth.signUp({
            email: cleanEmail,
            password,
            options: {
              data: {
                student_name: cleanName,
                usn: cleanUsn,
                mobile_number: cleanMobile
              }
            }
          });

      if (result.error) {
        const msg = /already registered/i.test(result.error.message || '')
          ? 'This email address is already registered. Please proceed to Student Login.'
          : result.error.message;
        setError(msg || 'Registration failed.');
        return;
      }

      if (result.data?.session && result.data?.user) {
        setSuccess(`Registration successful! Welcome ${cleanName} (${cleanUsn}). You may now open your Student Dashboard.`);
      } else {
        setSuccess(`Registration successful! A confirmation link has been sent to ${cleanEmail}. Please verify your email and then sign in.`);
      }
    } catch (err) {
      setError(err.message || 'Unexpected error during registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header flex flex-wrap items-center justify-between gap-2">
          <span>Student Account Registration</span>
          <span className="text-[11px] font-normal text-[#495057]">
            All fields marked with <strong className="text-[#dc3545]">*</strong> are mandatory
          </span>
        </div>

        <div className="p-5 sm:p-6">
          {error && (
            <div className="mb-4 p-3 bg-[#f8d7da] border border-[#f5c6cb] text-[#721c24] rounded-[2px] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-[#d1e7dd] border border-[#badbcc] text-[#0f5132] rounded-[2px] text-xs space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigatePage?.('login')}
                className="vtu-btn-primary text-xs py-1.5 px-3"
              >
                Proceed to Student Login →
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-fullname" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Student Full Name <span className="text-[#dc3545]">*</span>
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name as per VTU records"
                  required
                  className="vtu-input"
                />
              </div>

              <div>
                <label htmlFor="reg-usn-field" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  University Seat Number (USN) <span className="text-[#dc3545]">*</span>
                </label>
                <input
                  id="reg-usn-field"
                  type="text"
                  value={usn}
                  onChange={(e) => setUsn(e.target.value.toUpperCase())}
                  placeholder="4MW21CS045"
                  maxLength={12}
                  required
                  className="vtu-input font-mono font-bold uppercase"
                />
              </div>

              <div>
                <label htmlFor="reg-email-field" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Email Address <span className="text-[#dc3545]">*</span>
                </label>
                <input
                  id="reg-email-field"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  required
                  autoComplete="email"
                  className="vtu-input"
                />
              </div>

              <div>
                <label htmlFor="reg-mobile-field" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Mobile Number <span className="text-[#dc3545]">*</span>
                </label>
                <input
                  id="reg-mobile-field"
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  required
                  className="vtu-input font-mono"
                />
              </div>

              {schemes.length > 0 && (
                <div>
                  <label htmlFor="reg-scheme-field" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                    VTU Scheme
                  </label>
                  <select
                    id="reg-scheme-field"
                    value={schemeId}
                    onChange={(e) => setSchemeId(e.target.value)}
                    className="vtu-input"
                  >
                    <option value="">-- Select Scheme --</option>
                    {schemes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.scheme_name} ({s.scheme_year})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {branches.length > 0 && (
                <div>
                  <label htmlFor="reg-branch-field" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                    Department / Branch
                  </label>
                  <select
                    id="reg-branch-field"
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="vtu-input"
                  >
                    <option value="">-- Select Department --</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        [{b.branch_code}] {b.branch_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="reg-password-field" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Password <span className="text-[#dc3545]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-password-field"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    minLength={6}
                    required
                    autoComplete="new-password"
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

              <div>
                <label htmlFor="reg-confirm-password-field" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                  Confirm Password <span className="text-[#dc3545]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm-password-field"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    minLength={6}
                    required
                    autoComplete="new-password"
                    className="vtu-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#003366] cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
              <button type="submit" disabled={submitting} className="vtu-btn-primary flex items-center gap-2">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Registering...' : 'REGISTER STUDENT ACCOUNT'}</span>
              </button>

              <span className="text-xs text-[#495057]">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => onNavigatePage?.('login')}
                  className="text-[#003366] font-bold hover:underline cursor-pointer"
                >
                  Student Login →
                </button>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
