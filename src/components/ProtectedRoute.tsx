import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { firebaseUser, userProfile, role, loading, emailVerified, logout } = useAuth();
  const location = useLocation();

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

  if (userProfile?.accountStatus === 'suspended') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-navy-900 mb-2">Account Suspended</h1>
          <p className="text-sm text-slate-600 mb-6">
            Your account has been suspended by an administrator. Please contact NaijaArtisans
            support for review.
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

  const requiresAdminVerification = allowedRoles.includes('admin') && !emailVerified;
  if (!role || !allowedRoles.includes(role) || requiresAdminVerification) {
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
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
