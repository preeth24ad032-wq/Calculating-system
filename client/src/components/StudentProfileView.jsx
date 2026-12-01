import React, { useState } from 'react';
import { Loader2, AlertCircle, CheckCircle2, Lock, User } from 'lucide-react';

export default function StudentProfileView({ profile, academicData, onProfileUpdated }) {
  const [fullName, setFullName] = useState(profile?.studentName || '');
  const [mobileNumber, setMobileNumber] = useState(profile?.mobileNumber || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    const cleanName = fullName.trim();
    const cleanMobile = mobileNumber.trim();

    if (!cleanName) {
      setProfileMsg({ type: 'error', text: 'Full name cannot be empty.' });
      return;
    }
    if (cleanMobile && !/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      setProfileMsg({ type: 'error', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!window.supabaseClient || !profile?.id) {
      setProfileMsg({ type: 'error', text: 'Authentication session is not active.' });
      return;
    }

    setSavingProfile(true);
    try {
      await window.supabaseClient.auth.updateUser({
        data: {
          student_name: cleanName,
          mobile_number: cleanMobile || null
        }
      });

      const { error: updErr } = await window.supabaseClient
        .from('students')
        .update({ student_name: cleanName })
        .eq('id', profile.id);

      if (updErr) {
        console.warn('[Profile] Table update warning:', updErr.message);
      }

      setProfileMsg({ type: 'success', text: 'Personal details updated successfully.' });
      onProfileUpdated?.();
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Unable to update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    if (!window.supabaseClient) {
      setPasswordMsg({ type: 'error', text: 'Authentication session is not active.' });
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await window.supabaseClient.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordMsg({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message || 'Unable to change password.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const semesters = academicData?.semesters || [];

  return (
    <div className="space-y-6">
      {/* Profile Details Card */}
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header flex items-center gap-2">
          <User className="w-4 h-4" />
          <span>My Student Profile &amp; Academic Information</span>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-[#f8f9fa] border border-[#dee2e6] p-4 text-xs">
            <div>
              <span className="text-[#6c757d] block font-semibold uppercase">USN</span>
              <span className="font-mono font-bold text-sm text-[#003366]">{profile?.usn || 'Not Set'}</span>
            </div>
            <div>
              <span className="text-[#6c757d] block font-semibold uppercase">Registered Email</span>
              <span className="font-semibold text-[#212529] break-all">{profile?.email || 'Not Set'}</span>
            </div>
            <div>
              <span className="text-[#6c757d] block font-semibold uppercase">Department / Branch</span>
              <span className="font-semibold text-[#212529]">{profile?.branchName || 'Engineering'}</span>
            </div>
            <div>
              <span className="text-[#6c757d] block font-semibold uppercase">VTU Scheme</span>
              <span className="font-semibold text-[#212529]">{profile?.schemeName || 'VTU CBCS'}</span>
            </div>
            <div>
              <span className="text-[#6c757d] block font-semibold uppercase">Overall CGPA</span>
              <span className="font-mono font-bold text-[#003366]">
                {academicData?.totalSemesters > 0 ? `${academicData.cgpa.toFixed(2)} / 10.00` : 'No results yet'}
              </span>
            </div>
            <div>
              <span className="text-[#6c757d] block font-semibold uppercase">Security Policy</span>
              <span className="font-semibold text-[#198754]">Private Student RLS Active</span>
            </div>
          </div>

          {profileMsg && (
            <div
              className={`p-3 rounded-[2px] text-xs border flex items-center gap-2 ${
                profileMsg.type === 'success'
                  ? 'bg-[#d1e7dd] border-[#badbcc] text-[#0f5132]'
                  : 'bg-[#f8d7da] border-[#f5c6cb] text-[#721c24]'
              }`}
            >
              {profileMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleProfileSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label htmlFor="profile-fullname" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                Student Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="vtu-input"
              />
            </div>

            <div>
              <label htmlFor="profile-mobile" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                Mobile Number
              </label>
              <input
                id="profile-mobile"
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                maxLength={10}
                className="vtu-input font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <button type="submit" disabled={savingProfile} className="vtu-btn-primary flex items-center gap-2">
                {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{savingProfile ? 'Updating...' : 'Update Personal Details'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Academic History Summary */}
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header">Academic History Summary</div>
        <div className="p-4 sm:p-6">
          {semesters.length === 0 ? (
            <p className="text-xs text-[#6c757d]">No semester records saved in your account yet.</p>
          ) : (
            <div className="overflow-x-auto border border-[#ced4da]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#e9ecef] text-[#333333]">
                  <tr>
                    <th className="py-2 px-3">Semester</th>
                    <th className="py-2 px-3 text-center">Credits</th>
                    <th className="py-2 px-3 text-center">SGPA</th>
                    <th className="py-2 px-3 text-center">Result Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dee2e6]">
                  {semesters.map((s) => (
                    <tr key={s.semester}>
                      <td className="py-2 px-3 font-semibold">Semester {s.semester}</td>
                      <td className="py-2 px-3 text-center font-mono">{s.credits}</td>
                      <td className="py-2 px-3 text-center font-mono font-bold text-[#003366]">{s.sgpa.toFixed(2)}</td>
                      <td className={`py-2 px-3 text-center font-bold ${s.resultStatus === 'Pass' ? 'text-[#198754]' : 'text-[#dc3545]'}`}>
                        {s.resultStatus}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Change Password Card */}
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header flex items-center gap-2">
          <Lock className="w-4 h-4" />
          <span>Account Security — Change Password</span>
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          {passwordMsg && (
            <div
              className={`p-3 rounded-[2px] text-xs border flex items-center gap-2 ${
                passwordMsg.type === 'success'
                  ? 'bg-[#d1e7dd] border-[#badbcc] text-[#0f5132]'
                  : 'bg-[#f8d7da] border-[#f5c6cb] text-[#721c24]'
              }`}
            >
              {passwordMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{passwordMsg.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-password" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
                placeholder="Minimum 6 characters"
                className="vtu-input"
              />
            </div>

            <div>
              <label htmlFor="confirm-new-password" className="block text-xs font-bold uppercase text-[#333333] mb-1">
                Confirm New Password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                minLength={6}
                required
                placeholder="Re-enter new password"
                className="vtu-input"
              />
            </div>

            <div className="sm:col-span-2">
              <button type="submit" disabled={savingPassword} className="vtu-btn-primary flex items-center gap-2">
                {savingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{savingPassword ? 'Updating...' : 'Change Password'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
