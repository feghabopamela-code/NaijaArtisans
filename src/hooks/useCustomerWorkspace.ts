import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchActiveAnnouncements,
  fetchApprovedArtisans,
  fetchCustomerReports,
  fetchCustomerReviews,
  fetchCustomerSavedArtisans,
  fetchUserNotifications,
} from '../services/firestoreService';
import type {
  Announcement,
  AppNotification,
  ArtisanProfile,
  Report,
  Review,
  SavedArtisan,
} from '../types';

export function useCustomerWorkspace() {
  const { firebaseUser } = useAuth();
  const [savedRecords, setSavedRecords] = useState<SavedArtisan[]>([]);
  const [savedArtisans, setSavedArtisans] = useState<ArtisanProfile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [saved, approved, revs, rpts, notifs, anns] = await Promise.all([
        fetchCustomerSavedArtisans(firebaseUser.uid).catch(() => []),
        fetchApprovedArtisans().catch(() => []),
        fetchCustomerReviews(firebaseUser.uid).catch(() => []),
        fetchCustomerReports(firebaseUser.uid).catch(() => []),
        fetchUserNotifications(firebaseUser.uid).catch(() => []),
        fetchActiveAnnouncements('customers').catch(() => []),
      ]);
      setSavedRecords(saved);
      const approvedMap = new Map(approved.map((a) => [a.artisanId, a]));
      setSavedArtisans(
        saved
          .map((s) => approvedMap.get(s.artisanId))
          .filter((a): a is ArtisanProfile => Boolean(a))
      );
      setReviews(revs);
      setReports(rpts);
      setNotifications(notifs);
      setAnnouncements(anns);
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    savedRecords,
    savedArtisans,
    reviews,
    reports,
    notifications,
    announcements,
    loading,
    reload,
  };
}
