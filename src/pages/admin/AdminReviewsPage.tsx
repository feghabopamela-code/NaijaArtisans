import { Star } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatTimestamp } from '../../lib/utils';
import { adminModerateReview } from '../../services/firestoreService';
import type { Review, ReviewStatus } from '../../types';

export function AdminReviewsPage() {
  const { firebaseUser } = useAuth();
  const { reviews, loading, reload } = useAdminWorkspace();

  const handleStatus = async (review: Review, status: ReviewStatus) => {
    if (!firebaseUser) return;
    await adminModerateReview(review, status, firebaseUser.uid, firebaseUser.email || '');
    await reload();
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Reviews Moderation"
      subtitle="Review customer feedback and hide inappropriate content"
    >
      <SEO title="Reviews Moderation" />

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {loading ? (
          <div className="h-40 animate-pulse bg-slate-100" />
        ) : reviews.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No customer reviews submitted yet.</p>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.reviewId}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-sm font-bold text-navy-900">
                  {rev.customerName} on {rev.artisanName || rev.artisanId}
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-slate-500 ml-2 tabular-nums">
                    {formatTimestamp(rev.createdAt)} · Status: {rev.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{rev.reviewText}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {rev.status !== 'visible' && (
                  <button
                    type="button"
                    onClick={() => void handleStatus(rev, 'visible')}
                    className="px-3 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200 rounded-lg cursor-pointer"
                  >
                    Approve / Show
                  </button>
                )}
                {rev.status !== 'hidden' && (
                  <button
                    type="button"
                    onClick={() => void handleStatus(rev, 'hidden')}
                    className="px-3 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 rounded-lg cursor-pointer"
                  >
                    Hide Review
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
