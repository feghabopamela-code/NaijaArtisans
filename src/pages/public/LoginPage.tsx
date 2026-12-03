import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

function routeForRole(role?: UserRole | null): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'artisan') return '/artisan/dashboard';
  return '/customer/dashboard';
}

export function LoginPage() {
  const {
    firebaseUser,
    userProfile,
    role,
    emailVerified,
    loginWithEmail,
    loginWithGoogle,
    requestPasswordReset,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const profile = await loginWithEmail(email, password);
      const target = fromPath && fromPath !== '/login' ? fromPath : routeForRole(profile?.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid email or password. Please check your credentials and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setBusy(true);
    setError('');
    try {
      const profile = await loginWithGoogle('customer');
      const target = fromPath && fromPath !== '/login' ? fromPath : routeForRole(profile?.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Enter your account email address first.');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await requestPasswordReset(email);
      setMessage('Password reset link sent. Please check your inbox and spam folder.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send password reset email. Verify the address and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <SEO title="Login" description="Sign in to your NaijaArtisans customer, artisan, or administrator account." />

      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            {resetMode ? 'Reset Your Password' : 'Sign In to NaijaArtisans'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {resetMode
              ? 'Enter your email address to receive a password reset link.'
              : 'Access your Customer, Artisan, or Administrator dashboard.'}
          </p>

          {firebaseUser && userProfile && (
            <div className="mt-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
              <p className="text-slate-700">
                Signed in as <span className="font-semibold text-navy-900">{firebaseUser.email}</span>{' '}
                ({userProfile.role} ·{' '}
                <span className={emailVerified ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                  {emailVerified ? 'Email Verified' : 'Email Unverified'}
                </span>
                )
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={routeForRole(role)}
                  className="font-semibold text-teal-700 hover:underline"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="font-medium text-slate-600 hover:text-navy-900 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg">
              {error}
            </div>
          )}
          {message && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg">
              {message}
            </div>
          )}

          {resetMode ? (
            <form onSubmit={handleReset} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Sending...' : 'Send Reset Link'}
              </button>
              <button
                type="button"
                onClick={() => setResetMode(false)}
                className="w-full text-xs font-medium text-slate-600 hover:text-navy-900 cursor-pointer"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void handleGoogleLogin()}
                disabled={busy}
                className="mt-6 w-full py-2.5 px-4 text-sm font-semibold text-navy-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>Continue with Google</span>
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px bg-slate-200 flex-1" />
                <span className="text-xs text-slate-400">or with email</span>
                <div className="h-px bg-slate-200 flex-1" />
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setResetMode(true)}
                      className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-navy-900 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            </>
          )}

          <p className="mt-6 text-center text-xs text-slate-600">
            New to NaijaArtisans?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
