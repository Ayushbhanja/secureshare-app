import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  KeyRound,
  SlidersHorizontal,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  Save,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../hooks/useAuth';
import { settingsService } from '../../services/settingsService';
import { adminService } from '../../services/adminService';
import { authService } from '../../services/authService';
import { extractApiError } from '../../services/apiClient';

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || 'General');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

  const [policy, setPolicy] = useState(null);
  const [policyLoading, setPolicyLoading] = useState(true);
  const [policySaving, setPolicySaving] = useState(false);
  const [policyMsg, setPolicyMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    setFullName(user?.fullName || '');
    setDepartment(user?.department || 'General');
  }, [user]);

  const loadPolicy = useCallback(async () => {
    setPolicyLoading(true);
    try {
      const data = await settingsService.getPolicy();
      setPolicy(data);
    } catch (error) {
      setPolicyMsg({
        type: 'error',
        text: extractApiError(error, 'Failed to load DLP policy settings.').message,
      });
    } finally {
      setPolicyLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicy();
  }, [loadPolicy]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });
    setProfileSaving(true);
    try {
      const updated = await settingsService.updateProfile({
        fullName: fullName.trim(),
        department: department.trim(),
      });
      updateUser(updated);
      setProfileMsg({ type: 'success', text: 'Profile details updated.' });
    } catch (error) {
      setProfileMsg({
        type: 'error',
        text: extractApiError(error, 'Failed to update profile.').message,
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPasswordSaving(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setPasswordMsg({
        type: 'success',
        text: 'Password updated! Signing you out to re-authenticate...',
      });
      setTimeout(async () => {
        await logout();
        navigate('/login', { replace: true });
      }, 1200);
    } catch (error) {
      setPasswordMsg({
        type: 'error',
        text: extractApiError(error, 'Failed to change password.').message,
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleSavePolicy = async (e) => {
    e.preventDefault();
    if (!isAdmin || !policy) return;
    setPolicyMsg({ type: '', text: '' });
    setPolicySaving(true);
    try {
      const updated = await adminService.updatePolicy({
        blockThreshold: Number(policy.blockThreshold),
        redactThreshold: Number(policy.redactThreshold),
        autoRedactDefault: Boolean(policy.autoRedactDefault),
        entropyThreshold: Number(policy.entropyThreshold),
        maxFileSizeMb: Number(policy.maxFileSizeMb),
        enabledDetectors: policy.enabledDetectors,
      });
      setPolicy(updated);
      setPolicyMsg({ type: 'success', text: 'Organization DLP policy saved and active.' });
    } catch (error) {
      setPolicyMsg({
        type: 'error',
        text: extractApiError(error, 'Failed to save DLP policy.').message,
      });
    } finally {
      setPolicySaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Policy &amp; Settings
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage your profile, account security, and organization DLP guardrails.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Profile Card */}
          <form
            onSubmit={handleSaveProfile}
            className="rounded-xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="h-9 w-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center">
                <UserCheck className="h-4 w-4 text-teal-700" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">Account Profile</h3>
                <p className="text-xs text-slate-500">
                  Role: <span className="font-semibold uppercase">{user?.role}</span> &bull; Status:{' '}
                  <span className="font-semibold capitalize">{user?.status}</span>
                </p>
              </div>
            </div>

            {profileMsg.text && (
              <div
                className={`rounded-lg border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                  profileMsg.type === 'success'
                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {profileMsg.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                )}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Department
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={profileSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-semibold"
              >
                {profileSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save Profile
              </button>
            </div>
          </form>

          {/* Security / Password Card */}
          <form
            onSubmit={handleChangePassword}
            className="rounded-xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="h-9 w-9 rounded-lg bg-navy-900/5 border border-slate-200 flex items-center justify-center">
                <KeyRound className="h-4 w-4 text-navy-900" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">Password &amp; Session</h3>
                <p className="text-xs text-slate-500">
                  Changing your password revokes all active refresh sessions.
                </p>
              </div>
            </div>

            {passwordMsg.text && (
              <div
                className={`rounded-lg border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                  passwordMsg.type === 'success'
                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {passwordMsg.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number & symbol"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={passwordSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-xs font-semibold"
              >
                {passwordSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" />
                )}
                Update Password
              </button>
            </div>
          </form>
        </div>

        {/* DLP Guardrails & Policy */}
        <form
          onSubmit={handleSavePolicy}
          className="rounded-xl bg-white border border-slate-200 p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center">
                <SlidersHorizontal className="h-4 w-4 text-teal-700" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Organization DLP Policy Guardrails
                </h3>
                <p className="text-xs text-slate-500">
                  Risk thresholds and active detection engines enforced on all scans.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 self-start">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              {isAdmin ? 'Admin Editable' : 'Read-Only Org Policy'}
            </span>
          </div>

          {policyMsg.text && (
            <div
              className={`rounded-lg border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                policyMsg.type === 'success'
                  ? 'border-teal-200 bg-teal-50 text-teal-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              <span>{policyMsg.text}</span>
            </div>
          )}

          {policyLoading || !policy ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Block Threshold (0-100)
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={100}
                    disabled={!isAdmin}
                    value={policy.blockThreshold}
                    onChange={(e) =>
                      setPolicy((p) => ({ ...p, blockThreshold: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-slate-300 disabled:bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Auto-Redact Threshold
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={95}
                    disabled={!isAdmin}
                    value={policy.redactThreshold}
                    onChange={(e) =>
                      setPolicy((p) => ({ ...p, redactThreshold: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-slate-300 disabled:bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Shannon Entropy Cutoff
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={3.0}
                    max={7.5}
                    disabled={!isAdmin}
                    value={policy.entropyThreshold}
                    onChange={(e) =>
                      setPolicy((p) => ({ ...p, entropyThreshold: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-slate-300 disabled:bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Max File Size (MB)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    disabled={!isAdmin}
                    value={policy.maxFileSizeMb}
                    onChange={(e) =>
                      setPolicy((p) => ({ ...p, maxFileSizeMb: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-slate-300 disabled:bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 pt-1">
                {[
                  { key: 'regex', label: 'Regex Secret & PII Rules' },
                  { key: 'luhn', label: 'Luhn Credit Card Validator' },
                  { key: 'entropy', label: 'High-Entropy Token Detector' },
                ].map((det) => (
                  <label
                    key={det.key}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-medium text-slate-700"
                  >
                    <span>{det.label}</span>
                    <input
                      type="checkbox"
                      disabled={!isAdmin}
                      checked={Boolean(policy.enabledDetectors?.[det.key])}
                      onChange={(e) =>
                        setPolicy((p) => ({
                          ...p,
                          enabledDetectors: {
                            ...p.enabledDetectors,
                            [det.key]: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                  </label>
                ))}
              </div>

              {Array.isArray(policy.allowedExtensions) && (
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-2">
                    Allowed File Extensions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {policy.allowedExtensions.map((ext) => (
                      <span
                        key={ext}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]"
                      >
                        {ext}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {isAdmin && (
                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={policySaving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-semibold"
                  >
                    {policySaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save DLP Policy
                  </button>
                </div>
              )}
            </>
          )}
        </form>
      </div>
    </DashboardLayout>
  );
}
