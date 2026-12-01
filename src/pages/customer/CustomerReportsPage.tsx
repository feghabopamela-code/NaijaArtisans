import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useCustomerWorkspace } from '../../hooks/useCustomerWorkspace';
import { formatDateTime } from '../../lib/utils';

export function CustomerReportsPage() {
  const { reports, loading } = useCustomerWorkspace();

  return (
    <DashboardLayout
      roleScope="customer"
      title="My Reports"
      subtitle="Track profile reports submitted for administrator investigation"
    >
      <SEO title="My Reports" />

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        {loading ? (
          <div className="h-40 bg-slate-100 rounded-lg animate-pulse" />
        ) : reports.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">
            You have not submitted any reports.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {reports.map((rpt) => (
              <li key={rpt.reportId} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-navy-900">
                    {rpt.artisanName || rpt.artisanId} — {rpt.reason}
                  </p>
                  <span className="text-xs font-semibold capitalize text-teal-700">
                    {rpt.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{rpt.description}</p>
                {rpt.adminDecision && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    Administrator note: {rpt.adminDecision}
                  </p>
                )}
                <p className="text-xs text-slate-400 tabular-nums">
                  Submitted {formatDateTime(rpt.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardLayout>
  );
}
