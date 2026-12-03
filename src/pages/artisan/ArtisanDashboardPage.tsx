import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  Megaphone,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { ArtisanProfilePrefill } from '../../components/ArtisanProfileForm';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useArtisanWorkspace } from '../../hooks/useArtisanWorkspace';
import { computeProfileCompletion, formatTimestamp } from '../../lib/utils';

export function ArtisanDashboardPage() {
  const { userProfile, emailVerified } = useAuth();
  const { artisan, notifications, announcements, loading } = useArtisanWorkspace();
  const location = useLocation();
  const prefill = (location.state as { prefill?: ArtisanProfilePrefill } | null)?.prefill || null;
  const profileLinkState = prefill ? { prefill } : undefined;
  const completion = computeProfileCompletion(artisan);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <DashboardLayout
      roleScope="artisan"
      title="Artisan Dashboard"
      subtitle={`Welcome back, ${userProfile?.fullName || 'Artisan'}`}
    >
      <SEO title="Artisan Dashboard" />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Banner */}
          {!artisan ? (
            <div className="bg-navy-900 text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">
                  {emailVerified
                    ? 'Complete Your Artisan Profile'
                    : 'Verify Email & Complete Your Artisan Profile'}
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  {emailVerified
                    ? 'Your application is awaiting profile details and administrator approval. Submit your trade details, location, and portfolio photos so administrators can approve your listing.'
                    : 'Your NaijaArtisans account is active. Please verify your email address above, then complete and submit your artisan profile for administrator review.'}
                </p>
              </div>
              <Link
                to="/artisan/profile"
                state={profileLinkState}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-teal-600 hover:bg-teal-500 text-white rounded-lg whitespace-nowrap shrink-0"
              >
                {emailVerified ? 'Complete Profile' : 'Preview Profile Form'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : artisan.approvalStatus === 'pending' ? (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-amber-950">Application Pending Review</h2>
                  <p className="text-xs text-amber-900 mt-1">
                    Your application is awaiting administrator approval. You can continue editing
                    permitted profile information while your listing remains hidden from public
                    search. Submitted {formatTimestamp(artisan.submittedAt)}.
                  </p>
                </div>
              </div>
              <Link
                to="/artisan/profile"
                state={profileLinkState}
                className="px-4 py-2 text-xs font-semibold bg-amber-700 text-white rounded-lg hover:bg-amber-800 whitespace-nowrap shrink-0"
              >
                Edit Profile
              </Link>
            </div>
          ) : artisan.approvalStatus === 'rejected' ? (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-rose-950">Application Rejected</h2>
                  <p className="text-xs text-rose-900 mt-1">
                    Reason: {artisan.rejectionReason || 'Please update your details and resubmit.'}
                  </p>
                </div>
              </div>
              <Link
                to="/artisan/profile"
                state={profileLinkState}
                className="px-4 py-2 text-xs font-semibold bg-rose-700 text-white rounded-lg whitespace-nowrap shrink-0"
              >
                Edit &amp; Resubmit
              </Link>
            </div>
          ) : artisan.approvalStatus === 'suspended' ? (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-rose-950">Profile Suspended</h2>
                  <p className="text-xs text-rose-900 mt-1">
                    Your artisan listing has been hidden from public search and platform updates are
                    paused, though your account remains intact. Reason:{' '}
                    {artisan.suspensionReason || 'Administrator review.'}
                  </p>
                </div>
              </div>
              <Link
                to="/contact"
                className="px-4 py-2 text-xs font-semibold bg-navy-900 text-white rounded-lg whitespace-nowrap shrink-0"
              >
                Contact Support
              </Link>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-emerald-950">Profile Approved &amp; Live</h2>
                  <p className="text-xs text-emerald-900 mt-1">
                    Customers in {artisan.neighbourhood}, {artisan.lga} can discover and contact you.
                  </p>
                </div>
              </div>
              <Link
                to={`/artisan/${artisan.artisanId}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-700 text-white rounded-lg whitespace-nowrap"
              >
                View Public Listing
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Profile Completion</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {completion.percent}%
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {completion.missing.length === 0
                  ? 'All key fields complete'
                  : `Missing: ${completion.missing[0]}`}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Application Status</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 capitalize">
                {artisan
                  ? artisan.approvalStatus
                  : userProfile?.approvalStatus || 'pending'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Email:{' '}
                <span className={emailVerified ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                  {emailVerified ? 'Verified' : 'Unverified'}
                </span>
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Profile Views</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {artisan?.profileViews ?? 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Verified signed-in profile visits</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Contact Clicks</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {artisan?.contactClicks ?? 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Call &amp; WhatsApp button clicks</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-bold text-navy-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  to="/artisan/profile"
                  state={profileLinkState}
                  className="p-4 border border-slate-200 rounded-lg hover:border-teal-600 transition-colors"
                >
                  <p className="text-sm font-bold text-navy-900">Edit Profile Details</p>
                  <p className="text-xs text-slate-500 mt-0.5">Update skills, bio &amp; area</p>
                </Link>
                <Link
                  to="/artisan/portfolio"
                  className="p-4 border border-slate-200 rounded-lg hover:border-teal-600 transition-colors"
                >
                  <p className="text-sm font-bold text-navy-900">Upload Work Photos</p>
                  <p className="text-xs text-slate-500 mt-0.5">Showcase completed jobs</p>
                </Link>
                <Link
                  to="/artisan/services"
                  className="p-4 border border-slate-200 rounded-lg hover:border-teal-600 transition-colors"
                >
                  <p className="text-sm font-bold text-navy-900">Set Availability</p>
                  <p className="text-xs text-slate-500 mt-0.5">Available, Busy, or Unavailable</p>
                </Link>
                <Link
                  to="/artisan/application-status"
                  className="p-4 border border-slate-200 rounded-lg hover:border-teal-600 transition-colors"
                >
                  <p className="text-sm font-bold text-navy-900">Review Status</p>
                  <p className="text-xs text-slate-500 mt-0.5">Check admin feedback</p>
                </Link>
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-teal-600" />
                  Notifications ({unreadCount} unread)
                </h2>
                <Link to="/artisan/notifications" className="text-xs font-semibold text-teal-700">
                  View all
                </Link>
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500">No notifications yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {notifications.slice(0, 4).map((n) => (
                    <li key={n.notificationId} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-semibold text-navy-900">{n.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {announcements.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 mb-3">
                <Megaphone className="w-4 h-4 text-teal-600" />
                Platform Announcements
              </h2>
              <div className="space-y-3">
                {announcements.map((a) => (
                  <div key={a.announcementId} className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                    <p className="text-sm font-bold text-navy-900">{a.title}</p>
                    <p className="text-xs text-slate-600 mt-1">{a.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
