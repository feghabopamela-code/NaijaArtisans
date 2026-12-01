import { useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, ShieldAlert, X, XCircle } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatDateTime } from '../../lib/utils';
import {
  adminApprovePendingRevision,
  adminReviewArtisan,
} from '../../services/firestoreService';
import type { ApprovalStatus, ArtisanProfile } from '../../types';

type FilterTab = 'all' | ApprovalStatus | 'revisions';

export function AdminApplicationsPage() {
  const { firebaseUser } = useAuth();
  const { artisans, loading, reload } = useAdminWorkspace();

  const [tab, setTab] = useState<FilterTab>('pending');
  const [selected, setSelected] = useState<ArtisanProfile | null>(null);
  const [actionState, setActionState] = useState<{
    type: 'approved' | 'rejected' | 'suspended' | 'reactivated' | 'approve_rev' | 'reject_rev';
    artisan: ArtisanProfile;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = artisans.filter((a) => {
    if (tab === 'all') return true;
    if (tab === 'revisions') return Boolean(a.hasPendingRevision);
    return a.approvalStatus === tab;
  });

  const handleConfirm = async (reason?: string) => {
    if (!actionState || !firebaseUser) return;
    setBusy(true);
    try {
      if (actionState.type === 'approve_rev' || actionState.type === 'reject_rev') {
        await adminApprovePendingRevision(
          actionState.artisan,
          actionState.type === 'approve_rev',
          firebaseUser.uid,
          firebaseUser.email || '',
          reason
        );
      } else {
        await adminReviewArtisan({
          artisan: actionState.artisan,
          decision: actionState.type,
          reason,
          actorUid: firebaseUser.uid,
          actorEmail: firebaseUser.email || '',
        });
      }
      setActionState(null);
      setSelected(null);
      await reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Application Management"
      subtitle="Review, approve, reject, suspend, or reactivate artisan applications"
    >
      <SEO title="Application Management" />

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-lg mb-6 w-fit">
        {(
          [
            { id: 'pending', label: 'Pending' },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
            { id: 'suspended', label: 'Suspended' },
            { id: 'revisions', label: 'Pending Edits' },
            { id: 'all', label: 'All' },
          ] as Array<{ id: FilterTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Applications Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="h-48 animate-pulse bg-slate-100" />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No artisan applications in this view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Artisan Name</th>
                  <th className="px-5 py-3.5">Occupation</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((a) => (
                  <tr key={a.artisanId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-navy-900">
                      {a.fullName}
                      {a.hasPendingRevision && (
                        <span className="block text-xs font-medium text-teal-700">
                          Has pending profile edits
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{a.occupation}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {a.neighbourhood}, {a.lga}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums">
                      {formatDateTime(a.submittedAt)}
                    </td>
                    <td className="px-5 py-3.5 capitalize font-semibold text-xs">
                      <span
                        className={
                          a.approvalStatus === 'approved'
                            ? 'text-emerald-700'
                            : a.approvalStatus === 'pending'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }
                      >
                        {a.approvalStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(a)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Application Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-navy-900">{selected.fullName}</h2>
                <p className="text-sm text-teal-700 font-medium">
                  {selected.occupation} · {selected.categoryName || selected.categoryId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500">Contact</p>
                <p>Phone: {selected.phoneNumber}</p>
                <p>WhatsApp: {selected.whatsappNumber}</p>
                <p>Email: {selected.email || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Location &amp; Experience</p>
                <p>
                  {selected.street ? `${selected.street}, ` : ''}
                  {selected.neighbourhood}, {selected.city}, {selected.lga}, {selected.state}
                </p>
                <p className="tabular-nums">{selected.experienceYears} years experience</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Professional Description</p>
              <p className="text-sm text-slate-700 whitespace-pre-line">{selected.description}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">
                Uploaded Photographs ({selected.portfolioImages?.length || 0} portfolio)
              </p>
              <div className="flex flex-wrap gap-3">
                {selected.profileImage && (
                  <img
                    src={selected.profileImage}
                    alt="Profile"
                    className="w-24 h-24 rounded-lg object-cover border border-slate-200"
                  />
                )}
                {selected.portfolioImages?.map((img, i) => (
                  <img
                    key={img + i}
                    src={img}
                    alt={`Work ${i + 1}`}
                    className="w-24 h-24 rounded-lg object-cover border border-slate-200"
                  />
                ))}
              </div>
            </div>

            {selected.hasPendingRevision && selected.pendingRevision && (
              <div className="p-4 bg-teal-50 border border-teal-200 rounded-lg space-y-2">
                <p className="text-xs font-bold text-teal-950">Pending Profile Revision</p>
                <p className="text-xs text-teal-900">
                  Proposed occupation: {selected.pendingRevision.occupation} · Proposed area:{' '}
                  {selected.pendingRevision.neighbourhood}, {selected.pendingRevision.lga}
                </p>
                <p className="text-xs text-teal-900">{selected.pendingRevision.description}</p>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActionState({ type: 'approve_rev', artisan: selected })}
                    className="px-3 py-1.5 text-xs font-semibold bg-teal-700 text-white rounded-lg cursor-pointer"
                  >
                    Approve Edits
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionState({ type: 'reject_rev', artisan: selected })}
                    className="px-3 py-1.5 text-xs font-semibold bg-rose-600 text-white rounded-lg cursor-pointer"
                  >
                    Decline Edits
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
              {(selected.approvalStatus === 'pending' || selected.approvalStatus === 'rejected') && (
                <button
                  type="button"
                  onClick={() => setActionState({ type: 'approved', artisan: selected })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Application
                </button>
              )}
              {selected.approvalStatus === 'pending' && (
                <button
                  type="button"
                  onClick={() => setActionState({ type: 'rejected', artisan: selected })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  Reject with Reason
                </button>
              )}
              {selected.approvalStatus === 'approved' && (
                <button
                  type="button"
                  onClick={() => setActionState({ type: 'suspended', artisan: selected })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Suspend Profile
                </button>
              )}
              {selected.approvalStatus === 'suspended' && (
                <button
                  type="button"
                  onClick={() => setActionState({ type: 'reactivated', artisan: selected })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reactivate Profile
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(actionState)}
        title={
          actionState?.type === 'approved'
            ? 'Approve Artisan Application'
            : actionState?.type === 'rejected'
              ? 'Reject Artisan Application'
              : actionState?.type === 'suspended'
                ? 'Suspend Approved Artisan'
                : actionState?.type === 'reactivated'
                  ? 'Reactivate Artisan Profile'
                  : actionState?.type === 'approve_rev'
                    ? 'Publish Profile Revision'
                    : 'Decline Profile Revision'
        }
        description={
          actionState?.type === 'approved'
            ? `Approving ${actionState.artisan.fullName} will make their profile publicly visible in directory searches.`
            : actionState?.type === 'rejected'
              ? `Provide a clear reason so ${actionState.artisan.fullName} can correct and resubmit their application.`
              : actionState?.type === 'suspended'
                ? `Suspending ${actionState.artisan.fullName} removes their profile from public search immediately.`
                : `Confirm this moderation action for ${actionState?.artisan.fullName}.`
        }
        confirmLabel="Confirm Action"
        tone={
          actionState?.type === 'rejected' ||
          actionState?.type === 'suspended' ||
          actionState?.type === 'reject_rev'
            ? 'danger'
            : 'primary'
        }
        requireReason={
          actionState?.type === 'rejected' ||
          actionState?.type === 'suspended' ||
          actionState?.type === 'reject_rev'
        }
        reasonLabel="Moderation Reason"
        busy={busy}
        onCancel={() => setActionState(null)}
        onConfirm={handleConfirm}
      />
    </DashboardLayout>
  );
}
