import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatTimestamp } from '../../lib/utils';
import {
  adminCreateFeaturedPlacement,
  adminDeleteFeaturedPlacement,
  adminToggleFeaturedPlacement,
} from '../../services/firestoreService';

export function AdminFeaturedArtisansPage() {
  const { firebaseUser } = useAuth();
  const { artisans, featured, loading, reload } = useAdminWorkspace();

  const approvedArtisans = artisans.filter((a) => a.approvalStatus === 'approved');
  const artisanMap = new Map(artisans.map((a) => [a.artisanId, a]));

  const [artisanId, setArtisanId] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artisanId || !firebaseUser) return;
    setSaving(true);
    try {
      await adminCreateFeaturedPlacement({
        artisanId,
        startDate: new Date(`${startDate}T00:00:00`),
        endDate: new Date(`${endDate}T23:59:59`),
        actorUid: firebaseUser.uid,
        actorEmail: firebaseUser.email || '',
      });
      setArtisanId('');
      await reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Featured Artisans"
      subtitle="Highlight approved artisans on the homepage with explicit start and end dates"
    >
      <SEO title="Featured Artisans" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="text-base font-bold text-navy-900">Add Featured Placement</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Approved Artisan
            </label>
            <select
              required
              value={artisanId}
              onChange={(e) => setArtisanId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="">Select an approved artisan...</option>
              {approvedArtisans.map((a) => (
                <option key={a.artisanId} value={a.artisanId}>
                  {a.fullName} ({a.occupation} · {a.neighbourhood})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={saving || approvedArtisans.length === 0}
            className="w-full py-2.5 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Schedule Placement'}
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {loading ? (
            <div className="h-40 animate-pulse bg-slate-100" />
          ) : featured.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No featured placements configured yet.
            </p>
          ) : (
            featured.map((f) => {
              const art = artisanMap.get(f.artisanId);
              const expired = f.endDate?.toMillis ? f.endDate.toMillis() < Date.now() : false;
              return (
                <div key={f.featuredId} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-navy-900">
                      {art?.fullName || f.artisanId}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatTimestamp(f.startDate)} → {formatTimestamp(f.endDate)} ·{' '}
                      <span className={expired ? 'text-amber-700 font-semibold' : ''}>
                        {expired ? 'Expired' : f.active ? 'Active' : 'Paused'}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void adminToggleFeaturedPlacement(f.featuredId, !f.active).then(reload)
                      }
                      className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg cursor-pointer"
                    >
                      {f.active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void adminDeleteFeaturedPlacement(f.featuredId).then(reload)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      aria-label="Remove featured placement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
