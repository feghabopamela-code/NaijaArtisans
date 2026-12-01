import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';

export function AdminAnalyticsPage() {
  const { artisans, categories, users, reviews, reports, loading } = useAdminWorkspace();

  const categoryBreakdown = categories.map((cat) => ({
    name: cat.name,
    count: artisans.filter((a) => a.categoryId === cat.categoryId && a.approvalStatus === 'approved')
      .length,
  }));

  const lgaCounts = Array.from(
    artisans.reduce((map, a) => {
      if (a.approvalStatus === 'approved') {
        map.set(a.lga, (map.get(a.lga) || 0) + 1);
      }
      return map;
    }, new Map<string, number>())
  );

  return (
    <DashboardLayout
      roleScope="admin"
      title="Platform Analytics"
      subtitle="Live distribution derived strictly from Firestore collections"
    >
      <SEO title="Platform Analytics" />

      {loading ? (
        <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Registered Accounts</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">{users.length}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Approval Rate</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {artisans.length > 0
                  ? `${Math.round(
                      (artisans.filter((a) => a.approvalStatus === 'approved').length /
                        artisans.length) *
                        100
                    )}%`
                  : '0%'}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Visible Reviews</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {reviews.filter((r) => r.status === 'visible').length}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Resolved Reports</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {reports.filter((r) => r.status === 'resolved').length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-bold text-navy-900 mb-4">
                Approved Artisans by Category
              </h2>
              {categoryBreakdown.length === 0 ? (
                <p className="text-sm text-slate-500">No categories initialized yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {categoryBreakdown.map((row) => (
                    <li key={row.name} className="py-2.5 flex items-center justify-between">
                      <span className="text-slate-700">{row.name}</span>
                      <span className="font-mono font-semibold text-navy-900 tabular-nums">
                        {row.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-bold text-navy-900 mb-4">
                Approved Artisans by LGA
              </h2>
              {lgaCounts.length === 0 ? (
                <p className="text-sm text-slate-500">No approved artisans recorded yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {lgaCounts.map(([lgaName, count]) => (
                    <li key={lgaName} className="py-2.5 flex items-center justify-between">
                      <span className="text-slate-700">{lgaName}</span>
                      <span className="font-mono font-semibold text-navy-900 tabular-nums">
                        {count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
