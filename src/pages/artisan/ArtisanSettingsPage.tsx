import React, { useState } from 'react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { updateOwnUserProfile } from '../../services/firestoreService';

export function ArtisanSettingsPage() {
  const { firebaseUser, userProfile, emailVerified, requestPasswordReset, refreshAuthAndProfile } =
    useAuth();

  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [phoneNumber, setPhoneNumber] = useState(userProfile?.phoneNumber || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !emailVerified) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await updateOwnUserProfile(firebaseUser.uid, { fullName, phoneNumber });
      await refreshAuthAndProfile();
      setMessage('Account settings updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update settings.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!firebaseUser?.email) return;
    setMessage('');
    setError('');
    try {
      await requestPasswordReset(firebaseUser.email);
      setMessage(`Password reset link sent to ${firebaseUser.email}.`);
    } catch {
      setError('Unable to send password reset email.');
    }
  };

  return (
    <DashboardLayout
      roleScope="artisan"
      title="Account Settings"
      subtitle="Manage your login details and basic account preferences"
    >
      <SEO title="Artisan Settings" />

      <div className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        {message && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              disabled
              value={firebaseUser?.email || ''}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving || !emailVerified}
            className="px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Account Details'}
          </button>
        </form>

        <div className="pt-5 border-t border-slate-100">
          <h2 className="text-sm font-bold text-navy-900 mb-1">Password Management</h2>
          <p className="text-xs text-slate-500 mb-3">
            Request a password reset email if you sign in with Email/Password.
          </p>
          <button
            type="button"
            onClick={() => void handlePasswordReset()}
            className="px-4 py-2 text-xs font-semibold border border-slate-300 text-navy-900 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Send Password Reset Email
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
