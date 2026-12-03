import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  MessageSquareWarning,
  ShieldAlert,
  Star,
  Users,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatDateTime } from '../../lib/utils';

export function AdminDashboardPage() {
  const { users, artisans, reviews, reports, auditLogs, loading } = useAdminWorkspace();

  const totalCustomers = users.filter((u) => u.role === 'customer').length;
  const totalRegisteredArtisans = new Set([
    ...artisans.map((a) => a.uid),
    ...users.filter((u) => u.role === 'artisan').map((u) => u.uid),
  ]).size;
  const unverifiedEmailCount = users.filter((u) => u.emailVerified === false).length;
  const pendingCount = artisans.filter((a) => a.approvalStatus === 'pending').length;
  const approvedCount = artisans.filter((a) => a.approvalStatus === 'approved').length;
  const rejectedCount = artisans.filter((a) => a.approvalStatus === 'rejected').length;
  const suspendedCount = artisans.filter((a) => a.approvalStatus === 'suspended').length;
  const openReports = reports.filter(
    (r) => r.status === 'open' || r.status === 'investigating'
  ).length;

  const stats = [
    { label: 'Total Users', value: users.length, icon: Users },
    { label: 'Total Registered Artisans', value: totalRegisteredArtisans, icon: Briefcase },
    { label: 'Total Customers', value: totalCustomers, icon: Users },
    { label: 'Unverified Email Accounts', value: unverifiedEmailCount, icon: ShieldAlert },
    { label: 'Pending Applications', value: pendingCount, icon: Clock },
    { label: 'Approved Artisans', value: approvedCount, icon: CheckCircle2 },
    { label: 'Rejected Applications', value: rejectedCount, icon: XCircle },
    { label: 'Suspended Artisans', value: suspendedCount, icon: ShieldAlert },
    { label: 'Total Reviews', value: reviews.length, icon: Star },
    { label: 'Open Reports', value: openReports, icon: MessageSquareWarning },
  ];

  const pendingQueue = artisans.filter(
    (a) => a.approvalStatus === 'pending' || a.hasPendingRevision
  );

  return (
    <DashboardLayout
      roleScope="admin"
      title="Administrator Overview"
      subtitle="Live platform metrics and moderation queues from Firestore"
    >
      <SEO title="Administrator Dashboard" />

      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                    {loading ? '—' : item.value}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-navy-900 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Queue */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-navy-900">
                Pending Review Queue ({pendingQueue.length})
              </h2>
              <Link
                to="/admin/applications"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700"
              >
                Open Queue
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {loading ? (
              <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
            ) : pendingQueue.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No artisan applications or edits awaiting review right now.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {pendingQueue.slice(0, 5).map((a) => (
                  <li key={a.artisanId} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-navy-900">{a.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {a.occupation} · {a.neighbourhood}, {a.lga}
                      </p>
                    </div>
                    <Link
                      to="/admin/applications"
                      className="px-3 py-1.5 text-xs font-semibold bg-navy-900 text-white rounded-lg whitespace-nowrap"
                    >
                      Review
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Audit Log */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-navy-900 mb-4">Recent Audit Activity</h2>
            {loading ? (
              <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
            ) : auditLogs.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No administrative actions recorded yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {auditLogs.slice(0, 6).map((log) => (
                  <li key={log.logId} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-navy-900">{log.action}</span>
                      <span className="text-slate-400 tabular-nums">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-0.5 truncate">
                      {log.targetType} ({log.targetId}) {log.reason ? `— ${log.reason}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
