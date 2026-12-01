import { useState } from 'react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';

export function CustomerSettingsPage() {
  const { firebaseUser, userProfile, requestPasswordReset } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!firebaseUser?.email) return;
    setMessage('');
    setError('');
    try {
      await requestPasswordReset(firebaseUser.email);
      setMessage(`Password reset email sent to ${firebaseUser.email}.`);
    } catch {
      setError('Unable to send password reset email.');
    }
  };

  return (
    <DashboardLayout
      roleScope="customer"
      title="Account Settings"
      subtitle="Security and account overview"
    >
      <SEO title="Customer Settings" />

      <div className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-5">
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

        <div className="text-sm space-y-1.5">
          <p>
            <span className="text-slate-500">Email:</span>{' '}
            <span className="font-semibold text-navy-900">{firebaseUser?.email}</span>
          </p>
          <p>
            <span className="text-slate-500">Account Role:</span>{' '}
            <span className="font-semibold text-navy-900 capitalize">{userProfile?.role}</span>
          </p>
          <p>
            <span className="text-slate-500">Account Status:</span>{' '}
            <span className="font-semibold text-emerald-700 capitalize">
              {userProfile?.accountStatus || 'active'}
            </span>
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => void handleReset()}
            className="px-4 py-2 text-xs font-semibold border border-slate-300 text-navy-900 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Send Password Reset Email
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
