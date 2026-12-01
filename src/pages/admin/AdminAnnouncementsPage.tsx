import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { formatDateTime } from '../../lib/utils';
import {
  adminDeleteAnnouncement,
  adminSaveAnnouncement,
  adminToggleAnnouncement,
} from '../../services/firestoreService';

export function AdminAnnouncementsPage() {
  const { firebaseUser } = useAuth();
  const { announcements, loading, reload } = useAdminWorkspace();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState<'all' | 'artisans' | 'customers'>('all');
  const [saving, setSaving] = useState(false);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    try {
      await adminSaveAnnouncement({
        title,
        message,
        audience,
        active: true,
        createdBy: firebaseUser.uid,
      });
      setTitle('');
      setMessage('');
      await reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Announcements"
      subtitle="Publish platform-wide or role-targeted notices to user dashboards"
    >
      <SEO title="Platform Announcements" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handlePublish}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="text-base font-bold text-navy-900">Create Announcement</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as typeof audience)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Users</option>
              <option value="artisans">Artisans Only</option>
              <option value="customers">Customers Only</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer"
          >
            {saving ? 'Publishing...' : 'Publish Announcement'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {loading ? (
            <div className="h-40 animate-pulse bg-slate-100" />
          ) : announcements.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No announcements created yet.
            </p>
          ) : (
            announcements.map((a) => (
              <div key={a.announcementId} className="p-5 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-navy-900">{a.title}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      Audience: {a.audience} · {a.active ? 'Active' : 'Inactive'} ·{' '}
                      {formatDateTime(a.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void adminToggleAnnouncement(a.announcementId, !a.active).then(reload)
                      }
                      className="px-3 py-1 text-xs border border-slate-200 rounded-lg cursor-pointer"
                    >
                      {a.active ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void adminDeleteAnnouncement(a.announcementId).then(reload)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      aria-label="Delete announcement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-700">{a.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
