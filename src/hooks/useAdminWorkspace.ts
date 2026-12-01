import { useCallback, useEffect, useState } from 'react';
import {
  fetchAllAnnouncementsForAdmin,
  fetchAllArtisansForAdmin,
  fetchAllFeaturedPlacementsForAdmin,
  fetchAllReportsForAdmin,
  fetchAllReviewsForAdmin,
  fetchAllUsers,
  fetchAuditLogsForAdmin,
  fetchCategories,
} from '../services/firestoreService';
import type {
  Announcement,
  ArtisanProfile,
  AuditLog,
  Category,
  FeaturedArtisan,
  Report,
  Review,
  UserProfile,
} from '../types';

export function useAdminWorkspace() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [artisans, setArtisans] = useState<ArtisanProfile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [featured, setFeatured] = useState<FeaturedArtisan[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [u, a, c, rv, rp, f, an, al] = await Promise.all([
        fetchAllUsers().catch(() => []),
        fetchAllArtisansForAdmin().catch(() => []),
        fetchCategories(false).catch(() => []),
        fetchAllReviewsForAdmin().catch(() => []),
        fetchAllReportsForAdmin().catch(() => []),
        fetchAllFeaturedPlacementsForAdmin().catch(() => []),
        fetchAllAnnouncementsForAdmin().catch(() => []),
        fetchAuditLogsForAdmin().catch(() => []),
      ]);
      setUsers(u);
      setArtisans(a);
      setCategories(c);
      setReviews(rv);
      setReports(rp);
      setFeatured(f);
      setAnnouncements(an);
      setAuditLogs(al);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    users,
    artisans,
    categories,
    reviews,
    reports,
    featured,
    announcements,
    auditLogs,
    loading,
    reload,
  };
}
