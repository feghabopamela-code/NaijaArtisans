import { useState } from 'react';
import { Search } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatTimestamp } from '../../lib/utils';
import { adminReviewArtisan } from '../../services/firestoreService';
import type { ArtisanProfile } from '../../types';

export function AdminArtisansPage() {
  const { firebaseUser } = useAuth();
  const { users, artisans, categories, loading, reload } = useAdminWorkspace();
  const [queryText, setQueryText] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [target, setTarget] = useState<{
    artisan: ArtisanProfile;
    decision: 'suspended' | 'reactivated';
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const userByUid = new Map(users.map((u) => [u.uid, u]));
  const artisanUids = new Set(artisans.map((a) => a.uid));
  const preSubmissionArtisans = users.filter(
    (u) => u.role === 'artisan' && !artisanUids.has(u.uid)
  );

  const filtered = artisans.filter((a) => {
    if (catFilter && a.categoryId !== catFilter) return false;
    if (
      locationFilter &&
      !`${a.state} ${a.lga} ${a.neighbourhood}`.toLowerCase().includes(locationFilter.toLowerCase())
    ) {
      return false;
    }
    if (
      queryText &&
      !`${a.fullName} ${a.occupation} ${a.phoneNumber}`
        .toLowerCase()
        .includes(queryText.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleConfirm = async (reason?: string) => {
    if (!target || !firebaseUser) return;
    setBusy(true);
    try {
      await adminReviewArtisan({
        artisan: target.artisan,
        decision: target.decision,
        reason,
        actorUid: firebaseUser.uid,
        actorEmail: firebaseUser.email || '',
      });
      setTarget(null);
      await reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Artisan Management"
      subtitle="Search, filter, suspend, or reactivate artisan listings"
    >
      <SEO title="Artisan Management" />

      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search artisan name or occupation..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.categoryId} value={c.categoryId}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          placeholder="Filter by LGA or neighbourhood..."
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="h-48 animate-pulse bg-slate-100" />
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No artisan records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Category &amp; Trade</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Email Status</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((a) => {
                  const account = userByUid.get(a.uid);
                  return (
                    <tr key={a.artisanId}>
                      <td className="px-5 py-3.5 font-semibold text-navy-900">{a.fullName}</td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {a.occupation} · {a.categoryName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {a.neighbourhood}, {a.lga}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold">
                        {account?.emailVerified === true ? (
                          <span className="text-emerald-700">Verified</span>
                        ) : account?.emailVerified === false ? (
                          <span className="text-amber-700">Unverified</span>
                        ) : (
                          <span className="text-slate-400">Legacy</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold capitalize">
                        {a.approvalStatus}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {a.approvalStatus === 'approved' && (
                          <button
                            type="button"
                            onClick={() => setTarget({ artisan: a, decision: 'suspended' })}
                            className="px-3 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50 cursor-pointer"
                          >
                            Suspend
                          </button>
                        )}
                        {a.approvalStatus === 'suspended' && (
                          <button
                            type="button"
                            onClick={() => setTarget({ artisan: a, decision: 'reactivated' })}
                            className="px-3 py-1.5 text-xs font-semibold text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-50 cursor-pointer"
                          >
                            Reactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!loading && preSubmissionArtisans.length > 0 && (
        <div className="mt-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-bold text-navy-900">
              Artisan Accounts Awaiting Profile Submission ({preSubmissionArtisans.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Registered artisan accounts that have not yet submitted a trade profile (including
              unverified email signups).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3">Full Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Email Status</th>
                  <th className="px-5 py-3">Approval</th>
                  <th className="px-5 py-3">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {preSubmissionArtisans.map((u) => (
                  <tr key={u.uid}>
                    <td className="px-5 py-3 font-semibold text-navy-900">{u.fullName}</td>
                    <td className="px-5 py-3 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3 text-xs font-semibold">
                      {u.emailVerified === true ? (
                        <span className="text-emerald-700">Verified</span>
                      ) : (
                        <span className="text-amber-700">Unverified</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold capitalize text-amber-700">
                      {u.approvalStatus || 'pending'}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500 tabular-nums">
                      {formatTimestamp(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={target?.decision === 'suspended' ? 'Suspend Artisan' : 'Reactivate Artisan'}
        description={`Confirm moderation update for ${target?.artisan.fullName}.`}
        confirmLabel={target?.decision === 'suspended' ? 'Suspend' : 'Reactivate'}
        tone={target?.decision === 'suspended' ? 'danger' : 'primary'}
        requireReason={target?.decision === 'suspended'}
        busy={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleConfirm}
      />
    </DashboardLayout>
  );
}
