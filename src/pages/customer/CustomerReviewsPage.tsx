import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useCustomerWorkspace } from '../../hooks/useCustomerWorkspace';
import { formatTimestamp } from '../../lib/utils';

export function CustomerReviewsPage() {
  const { reviews, loading } = useCustomerWorkspace();

  return (
    <DashboardLayout
      roleScope="customer"
      title="My Reviews"
      subtitle="Feedback you have submitted on artisan profiles"
    >
      <SEO title="My Reviews" />

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        {loading ? (
          <div className="h-40 bg-slate-100 rounded-lg animate-pulse" />
        ) : reviews.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-sm text-slate-600 mb-4">
              You have not submitted any artisan reviews yet.
            </p>
            <Link
              to="/find-artisans"
              className="inline-flex px-4 py-2 text-xs font-semibold bg-navy-900 text-white rounded-lg"
            >
              Find an Artisan to Review
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <li key={rev.reviewId} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/artisan/${rev.artisanId}`}
                    className="text-sm font-bold text-navy-900 hover:text-teal-700"
                  >
                    {rev.artisanName || rev.artisanId}
                  </Link>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {formatTimestamp(rev.createdAt)} · Status: {rev.status}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700">{rev.reviewText}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardLayout>
  );
}
