import React, { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { MailCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const {
    firebaseUser,
    userProfile,
    role,
    loading,
    emailVerified,
    profileError,
    resendCooldown,
    resendVerificationEmail,
    refreshAuthAndProfile,
    logout,
  } = useAuth();
  const location = useLocation();
  const [retrying, setRetrying] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-navy-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-600">Checking account access...</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!userProfile || !role) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-navy-900 mb-2">Finishing Account Setup</h1>
          <p className="text-sm text-slate-600 mb-4">
            {profileError ||
              'We are signed into your authentication account, but your Firestore profile record could not be loaded yet.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={retrying}
              onClick={() => {
                setRetrying(true);
                void refreshAuthAndProfile().finally(() => setRetrying(false));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
              {retrying ? 'Retrying...' : 'Retry Loading Profile'}
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (userProfile.accountStatus === 'suspended') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-navy-900 mb-2">Account Suspended</h1>
          <p className="text-sm text-slate-600 mb-6">
            Your account has been temporarily suspended by an administrator. Your account data has
            not been deleted — please contact NaijaArtisans support for review.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              to="/contact"
              className="px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800"
            >
              Contact Support
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Only administrator access strictly requires email verification before entering the dashboard.
  // Artisans and customers are allowed into their dashboards while unverified to complete setup and verify.
  const requiresAdminVerification = role === 'admin' && !emailVerified;
  if (requiresAdminVerification) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <MailCheck className="w-10 h-10 text-amber-600 mx-auto" />
          <h1 className="text-xl font-bold text-navy-900">Administrator Verification Required</h1>
          <p className="text-sm text-slate-600">
            Please verify <span className="font-medium text-navy-900">{firebaseUser.email}</span>{' '}
            via the link sent to your inbox before accessing administrator controls.
          </p>
          {feedback && (
            <p
              className={`text-xs font-medium ${
                feedback.isError ? 'text-rose-700' : 'text-teal-700'
              }`}
            >
              {feedback.text}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={retrying || resendCooldown > 0}
              onClick={() => {
                setRetrying(true);
                void resendVerificationEmail()
                  .then((res) => {
                    if (res.sent) {
                      setFeedback({ text: 'Verification link sent. Check your inbox and spam folder.' });
                    } else {
                      setFeedback({
                        text: res.error || 'Could not send verification email.',
                        isError: true,
                      });
                    }
                  })
                  .finally(() => setRetrying(false));
              }}
              className="px-4 py-2 text-xs font-semibold border border-slate-300 text-navy-900 rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-60"
            >
              {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend Verification Email'}
            </button>
            <button
              type="button"
              disabled={retrying}
              onClick={() => {
                setRetrying(true);
                void refreshAuthAndProfile()
                  .then((verified) => {
                    if (!verified) {
                      setFeedback({
                        text: 'Email is not verified yet. Click the link in your inbox first.',
                        isError: true,
                      });
                    }
                  })
                  .finally(() => setRetrying(false));
              }}
              className="px-4 py-2 text-xs font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer disabled:opacity-60"
            >
              I&apos;ve Verified
            </button>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="text-xs font-medium text-slate-500 hover:text-navy-900 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(role)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-navy-900 mb-2">Access Denied</h1>
          <p className="text-sm text-slate-600 mb-6">
            You do not have permission to view this dashboard area.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              to="/"
              className="px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800"
            >
              Return Home
            </Link>
            {role === 'customer' && (
              <Link
                to="/customer/dashboard"
                className="px-4 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Customer Dashboard
              </Link>
            )}
            {role === 'artisan' && (
              <Link
                to="/artisan/dashboard"
                className="px-4 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Artisan Dashboard
              </Link>
            )}
            {role === 'admin' && (
              <Link
                to="/admin/dashboard"
                className="px-4 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
