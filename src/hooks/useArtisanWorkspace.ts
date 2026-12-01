import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchActiveAnnouncements,
  fetchArtisanById,
  fetchCategories,
  fetchUserNotifications,
} from '../services/firestoreService';
import {
  DEFAULT_CATEGORIES,
  type Announcement,
  type AppNotification,
  type ArtisanProfile,
  type Category,
} from '../types';

export function useArtisanWorkspace() {
  const { firebaseUser } = useAuth();
  const [artisan, setArtisan] = useState<ArtisanProfile | null>(null);
  const [categories, setCategories] = useState<Category[]>(() =>
    DEFAULT_CATEGORIES.map((c) => ({ ...c, active: true }))
  );
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [profile, cats, notifs, anns] = await Promise.all([
        fetchArtisanById(firebaseUser.uid).catch(() => null),
        fetchCategories(true).catch(() => []),
        fetchUserNotifications(firebaseUser.uid).catch(() => []),
        fetchActiveAnnouncements('artisans').catch(() => []),
      ]);
      setArtisan(profile);
      setCategories(
        cats.length > 0 ? cats : DEFAULT_CATEGORIES.map((c) => ({ ...c, active: true }))
      );
      setNotifications(notifs);
      setAnnouncements(anns);
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { artisan, categories, notifications, announcements, loading, reload };
}
