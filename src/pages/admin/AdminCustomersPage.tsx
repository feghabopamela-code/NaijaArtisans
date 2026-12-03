import { useState } from 'react';
import { Search } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatTimestamp } from '../../lib/utils';
import { adminSetUserStatus } from '../../services/firestoreService';
import type { UserProfile } from '../../types';

export function AdminCustomersPage() {
  const { firebaseUser } = useAuth();
  const { users, loading, reload } = useAdminWorkspace();
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState<{
    user: UserProfile;
    nextStatus: 'active' | 'suspended';
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const customers = users
    .filter((u) => u.role === 'customer')
    .filter(
      (u) =>
        !search ||
        `${u.fullName} ${u.email} ${u.phoneNumber}`
          .toLowerCase()
          .includes(search.toLowerCase())
    );

  const handleConfirm = async (reason?: string) => {
    if (!target || !firebaseUser) return;
    setBusy(true);
    try {
      await adminSetUserStatus(
        target.user.uid,
        target.nextStatus,
        firebaseUser.uid,
        firebaseUser.email || '',
        reason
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
      title="Customer Management"
      subtitle="View registered customer accounts and manage account status"
    >
      <SEO title="Customer Management" />

      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 max-w-md relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-7 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, email, or phone..."
          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="h-40 animate-pulse bg-slate-100" />
        ) : customers.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No customer accounts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Full Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Email Verification</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.uid}>
                    <td className="px-5 py-3.5 font-semibold text-navy-900">{c.fullName}</td>
                    <td className="px-5 py-3.5 text-slate-600">{c.email}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold">
                      {c.emailVerified === true ? (
                        <span className="text-emerald-700">Verified</span>
                      ) : c.emailVerified === false ? (
                        <span className="text-amber-700">Unverified</span>
                      ) : (
                        <span className="text-slate-400">Legacy</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{c.phoneNumber || '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums">
                      {formatTimestamp(c.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold capitalize">
                      <span
                        className={
                          c.accountStatus === 'active' ? 'text-emerald-700' : 'text-rose-700'
                        }
                      >
                        {c.accountStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setTarget({
                            user: c,
                            nextStatus: c.accountStatus === 'active' ? 'suspended' : 'active',
                          })
                        }
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        {c.accountStatus === 'active' ? 'Suspend' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        title={
          target?.nextStatus === 'suspended'
            ? 'Suspend Customer Account'
            : 'Reactivate Customer Account'
        }
        description={`Confirm status change for ${target?.user.fullName}.`}
        confirmLabel="Confirm"
        tone={target?.nextStatus === 'suspended' ? 'danger' : 'primary'}
        requireReason={target?.nextStatus === 'suspended'}
        busy={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleConfirm}
      />
    </DashboardLayout>
  );
}
