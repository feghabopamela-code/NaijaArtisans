import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatDateTime } from '../../lib/utils';
import { adminUpdateReport } from '../../services/firestoreService';
import type { Report, ReportStatus } from '../../types';

export function AdminReportsPage() {
  const { firebaseUser } = useAuth();
  const { reports, loading, reload } = useAdminWorkspace();
  const [target, setTarget] = useState<{ report: Report; nextStatus: ReportStatus } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleConfirm = async (reason?: string) => {
    if (!target || !firebaseUser) return;
    setBusy(true);
    try {
      await adminUpdateReport(
        target.report.reportId,
        target.nextStatus,
        reason || `Marked ${target.nextStatus}`,
        firebaseUser.uid,
        firebaseUser.email || ''
      );
      setTarget(null);
      await reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Reports Investigation"
      subtitle="Review customer reports against artisan listings and record administrative decisions"
    >
      <SEO title="Reports Investigation" />

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {loading ? (
          <div className="h-40 animate-pulse bg-slate-100" />
        ) : reports.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No reports submitted yet.</p>
        ) : (
          reports.map((rpt) => (
            <div key={rpt.reportId} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    {rpt.artisanName || rpt.artisanId} — {rpt.reason}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Submitted {formatDateTime(rpt.createdAt)} · Status:{' '}
                    <span className="font-semibold capitalize text-navy-900">{rpt.status}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTarget({ report: rpt, nextStatus: 'investigating' })}
                    className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Investigate
                  </button>
                  <button
                    type="button"
                    onClick={() => setTarget({ report: rpt, nextStatus: 'resolved' })}
                    className="px-3 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-lg cursor-pointer"
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    onClick={() => setTarget({ report: rpt, nextStatus: 'dismissed' })}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700">{rpt.description}</p>
              {rpt.adminDecision && (
                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  Decision note: {rpt.adminDecision}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        title={`Update Report Status (${target?.nextStatus})`}
        description="Record your investigation findings or resolution note."
        confirmLabel="Save Decision"
        requireReason
        reasonLabel="Administrative Decision"
        busy={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleConfirm}
      />
    </DashboardLayout>
  );
}
