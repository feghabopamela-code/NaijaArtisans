import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ShieldAlert, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useArtisanWorkspace } from '../../hooks/useArtisanWorkspace';
import { formatDateTime } from '../../lib/utils';

export function ArtisanApplicationStatusPage() {
  const { artisan, loading } = useArtisanWorkspace();

  return (
    <DashboardLayout
      roleScope="artisan"
      title="Application Status"
      subtitle="Track administrator verification and moderation decisions"
    >
      <SEO title="Application Status" />

      {loading ? (
        <div className="h-56 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : !artisan ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h2 className="text-lg font-bold text-navy-900">No Application Submitted Yet</h2>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            Complete your professional profile to submit it for administrator approval.
          </p>
          <Link
            to="/artisan/profile"
            className="inline-flex px-4 py-2 text-sm font-semibold bg-teal-600 text-white rounded-lg"
          >
            Complete Profile Now
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-start gap-4">
            {artisan.approvalStatus === 'approved' && (
              <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
            )}
            {artisan.approvalStatus === 'pending' && (
              <Clock className="w-8 h-8 text-amber-600 shrink-0" />
            )}
            {artisan.approvalStatus === 'rejected' && (
              <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
            )}
            {artisan.approvalStatus === 'suspended' && (
              <ShieldAlert className="w-8 h-8 text-rose-700 shrink-0" />
            )}

            <div>
              <p className="text-xs text-slate-500">Current Application Status</p>
              <h2 className="text-2xl font-bold text-navy-900 capitalize mt-0.5">
                {artisan.approvalStatus}
              </h2>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Submitted: {formatDateTime(artisan.submittedAt)}
                {artisan.reviewedAt && ` · Reviewed: ${formatDateTime(artisan.reviewedAt)}`}
              </p>
            </div>
          </div>

          {artisan.approvalStatus === 'pending' && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-950">
              Your application is awaiting administrator approval. You will be notified when your
              application has been reviewed, and you may edit permitted profile details in the
              meantime. While pending, your profile does not appear in public search.
            </div>
          )}

          {artisan.approvalStatus === 'approved' && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-950">
              Your profile is approved and publicly visible in NaijaArtisans search results.
              {artisan.hasPendingRevision && (
                <span className="block mt-2 font-medium text-navy-900">
                  Note: You also have profile edits awaiting administrator moderation.
                </span>
              )}
            </div>
          )}

          {artisan.approvalStatus === 'rejected' && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg space-y-3">
              <p className="text-sm font-bold text-rose-950">Administrator Feedback</p>
              <p className="text-sm text-rose-900">
                {artisan.rejectionReason || 'No specific reason recorded.'}
              </p>
              <Link
                to="/artisan/profile"
                className="inline-flex px-4 py-2 text-xs font-semibold bg-rose-700 text-white rounded-lg hover:bg-rose-800"
              >
                Edit &amp; Resubmit Application
              </Link>
            </div>
          )}

          {artisan.approvalStatus === 'suspended' && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg space-y-2">
              <p className="text-sm font-bold text-rose-950">Profile Suspended</p>
              <p className="text-sm text-rose-900">
                {artisan.suspensionReason ||
                  'Your profile has been temporarily suspended from public visibility.'}
              </p>
              <Link
                to="/contact"
                className="inline-flex text-xs font-semibold text-navy-900 underline"
              >
                Contact Support
              </Link>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
