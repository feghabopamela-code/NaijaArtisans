import { Bell, Check } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useArtisanWorkspace } from '../../hooks/useArtisanWorkspace';
import { formatDateTime } from '../../lib/utils';
import { markNotificationRead } from '../../services/firestoreService';

export function ArtisanNotificationsPage() {
  const { notifications, loading, reload } = useArtisanWorkspace();

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    await reload();
  };

  return (
    <DashboardLayout
      roleScope="artisan"
      title="Notifications"
      subtitle="Application review updates and platform alerts"
    >
      <SEO title="Artisan Notifications" />

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        {loading ? (
          <div className="h-40 animate-pulse bg-slate-100 rounded-lg" />
        ) : notifications.length === 0 ? (
          <div className="text-center py-10">
            <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">You have no notifications yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {notifications.map((n) => (
              <li
                key={n.notificationId}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    {n.title}{' '}
                    {!n.read && (
                      <span className="text-xs font-semibold text-teal-700 ml-1">· Unread</span>
                    )}
                  </p>
                  <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1 tabular-nums">
                    {formatDateTime(n.createdAt)}
                  </p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => void handleMarkRead(n.notificationId)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 shrink-0 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark as read
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardLayout>
  );
}
