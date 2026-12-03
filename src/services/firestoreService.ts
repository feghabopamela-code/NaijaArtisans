import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import {
  DEFAULT_CATEGORIES,
  OperationType,
  type Announcement,
  type AppNotification,
  type ApprovalStatus,
  type ArtisanProfile,
  type AuditLog,
  type AvailabilityStatus,
  type Category,
  type FeaturedArtisan,
  type PendingRevision,
  type Report,
  type ReportStatus,
  type Review,
  type ReviewStatus,
  type SavedArtisan,
  type UserProfile,
} from '../types';

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`;
}

function toMillis(ts?: Timestamp | Date | null): number {
  if (!ts) return 0;
  if (ts instanceof Date) return ts.getTime();
  if (typeof (ts as Timestamp).toMillis === 'function') return (ts as Timestamp).toMillis();
  return 0;
}

// ============================================================================
// Categories
// ============================================================================

export async function fetchCategories(onlyActive = true): Promise<Category[]> {
  try {
    const snap = await getDocs(collection(db, 'categories'));
    const items = snap.docs.map((d) => d.data() as Category);
    const filtered = onlyActive ? items.filter((c) => c.active) : items;
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function seedDefaultCategories(): Promise<number> {
  try {
    const existing = await getDocs(collection(db, 'categories'));
    const existingIds = new Set(existing.docs.map((d) => d.id));
    let created = 0;
    for (const cat of DEFAULT_CATEGORIES) {
      if (!existingIds.has(cat.categoryId)) {
        await setDoc(doc(db, 'categories', cat.categoryId), {
          categoryId: cat.categoryId,
          name: cat.name,
          description: cat.description,
          icon: cat.icon,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        created += 1;
      }
    }
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}

export async function saveCategory(
  category: {
    categoryId: string;
    name: string;
    description: string;
    icon: string;
    image?: string;
    active: boolean;
  },
  isNew: boolean
): Promise<void> {
  const path = `categories/${category.categoryId}`;
  try {
    const payload: Record<string, unknown> = {
      categoryId: category.categoryId,
      name: category.name.trim().slice(0, 80),
      description: category.description.trim().slice(0, 400),
      icon: category.icon.trim().slice(0, 60),
      active: category.active,
      updatedAt: serverTimestamp(),
    };
    if (category.image) {
      payload.image = category.image.trim().slice(0, 1000);
    }
    if (isNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(doc(db, 'categories', category.categoryId), payload);
    } else {
      await updateDoc(doc(db, 'categories', category.categoryId), payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

// ============================================================================
// Users & Admins
// ============================================================================

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs
      .map((d) => d.data() as UserProfile)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateOwnUserProfile(
  uid: string,
  updates: { fullName: string; phoneNumber: string; profileImage?: string }
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      fullName: updates.fullName.trim().slice(0, 120),
      phoneNumber: updates.phoneNumber.trim().slice(0, 24),
      updatedAt: serverTimestamp(),
    };
    if (updates.profileImage !== undefined) {
      payload.profileImage = updates.profileImage.trim().slice(0, 1000);
    }
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function adminSetUserStatus(
  targetUid: string,
  accountStatus: 'active' | 'suspended',
  actorUid: string,
  actorEmail: string,
  reason?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      accountStatus,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      action: accountStatus === 'suspended' ? 'suspend_user' : 'reactivate_user',
      targetType: 'user',
      targetId: targetUid,
      actorUid,
      actorEmail,
      reason: reason || `Account marked ${accountStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

// ============================================================================
// Artisans
// ============================================================================

export async function fetchApprovedArtisans(): Promise<ArtisanProfile[]> {
  try {
    const q = query(collection(db, 'artisans'), where('approvalStatus', '==', 'approved'));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ArtisanProfile)
      .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'artisans');
  }
}

export async function fetchAllArtisansForAdmin(): Promise<ArtisanProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'artisans'));
    return snap.docs
      .map((d) => d.data() as ArtisanProfile)
      .sort((a, b) => toMillis(b.submittedAt) - toMillis(a.submittedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'artisans');
  }
}

export async function fetchArtisanById(artisanId: string): Promise<ArtisanProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'artisans', artisanId));
    return snap.exists() ? (snap.data() as ArtisanProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `artisans/${artisanId}`);
  }
}

export interface ArtisanSubmissionInput {
  uid: string;
  fullName: string;
  phoneNumber: string;
  whatsappNumber: string;
  email?: string;
  showEmailPublicly?: boolean;
  profileImage?: string;
  categoryId: string;
  categoryName: string;
  occupation: string;
  additionalSkills: string[];
  experienceYears: number;
  description: string;
  state: string;
  lga: string;
  city: string;
  neighbourhood: string;
  street?: string;
  portfolioImages: string[];
}

export async function submitNewArtisanApplication(input: ArtisanSubmissionInput): Promise<void> {
  const path = `artisans/${input.uid}`;
  try {
    const payload: Record<string, unknown> = {
      artisanId: input.uid,
      uid: input.uid,
      fullName: input.fullName.trim().slice(0, 120),
      phoneNumber: input.phoneNumber.trim().slice(0, 24),
      whatsappNumber: input.whatsappNumber.trim().slice(0, 24),
      email: (input.email || '').trim().slice(0, 180),
      showEmailPublicly: Boolean(input.showEmailPublicly),
      profileImage: (input.profileImage || '').trim().slice(0, 1000),
      categoryId: input.categoryId,
      categoryName: input.categoryName.trim().slice(0, 80),
      occupation: input.occupation.trim().slice(0, 100),
      additionalSkills: input.additionalSkills.slice(0, 15).map((s) => s.trim().slice(0, 60)),
      experienceYears: Math.max(0, Math.min(70, Number(input.experienceYears) || 0)),
      description: input.description.trim().slice(0, 1500),
      state: input.state.trim().slice(0, 60),
      lga: input.lga.trim().slice(0, 80),
      city: input.city.trim().slice(0, 80),
      neighbourhood: input.neighbourhood.trim().slice(0, 80),
      street: (input.street || '').trim().slice(0, 160),
      portfolioImages: input.portfolioImages.slice(0, 12).map((u) => u.trim().slice(0, 1000)),
      availabilityStatus: 'available',
      approvalStatus: 'pending',
      profileViews: 0,
      contactClicks: 0,
      averageRating: 0,
      reviewCount: 0,
      hasPendingRevision: false,
      submittedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'artisans', input.uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateArtisanAvailability(
  artisanId: string,
  availabilityStatus: AvailabilityStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'artisans', artisanId), {
      availabilityStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `artisans/${artisanId}`);
  }
}

export async function updateArtisanPhotos(
  artisanId: string,
  profileImage: string,
  portfolioImages: string[]
): Promise<void> {
  try {
    await updateDoc(doc(db, 'artisans', artisanId), {
      profileImage: profileImage.trim().slice(0, 1000),
      portfolioImages: portfolioImages.slice(0, 12).map((u) => u.trim().slice(0, 1000)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `artisans/${artisanId}`);
  }
}

export async function resubmitArtisanApplication(
  artisanId: string,
  input: Omit<ArtisanSubmissionInput, 'uid'>,
  currentStatus: ApprovalStatus
): Promise<void> {
  const path = `artisans/${artisanId}`;
  try {
    if (currentStatus === 'approved') {
      // Material edits on an approved profile are queued for admin moderation first
      const revision: PendingRevision = {
        fullName: input.fullName.trim().slice(0, 120),
        phoneNumber: input.phoneNumber.trim().slice(0, 24),
        whatsappNumber: input.whatsappNumber.trim().slice(0, 24),
        email: (input.email || '').trim().slice(0, 180),
        showEmailPublicly: Boolean(input.showEmailPublicly),
        categoryId: input.categoryId,
        categoryName: input.categoryName.trim().slice(0, 80),
        occupation: input.occupation.trim().slice(0, 100),
        additionalSkills: input.additionalSkills.slice(0, 15).map((s) => s.trim().slice(0, 60)),
        experienceYears: Math.max(0, Math.min(70, Number(input.experienceYears) || 0)),
        description: input.description.trim().slice(0, 1500),
        state: input.state.trim().slice(0, 60),
        lga: input.lga.trim().slice(0, 80),
        city: input.city.trim().slice(0, 80),
        neighbourhood: input.neighbourhood.trim().slice(0, 80),
        street: (input.street || '').trim().slice(0, 160),
        submittedAtIso: new Date().toISOString(),
      };
      await updateDoc(doc(db, 'artisans', artisanId), {
        hasPendingRevision: true,
        pendingRevision: revision,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const payload: Record<string, unknown> = {
      fullName: input.fullName.trim().slice(0, 120),
      phoneNumber: input.phoneNumber.trim().slice(0, 24),
      whatsappNumber: input.whatsappNumber.trim().slice(0, 24),
      email: (input.email || '').trim().slice(0, 180),
      showEmailPublicly: Boolean(input.showEmailPublicly),
      profileImage: (input.profileImage || '').trim().slice(0, 1000),
      categoryId: input.categoryId,
      categoryName: input.categoryName.trim().slice(0, 80),
      occupation: input.occupation.trim().slice(0, 100),
      additionalSkills: input.additionalSkills.slice(0, 15).map((s) => s.trim().slice(0, 60)),
      experienceYears: Math.max(0, Math.min(70, Number(input.experienceYears) || 0)),
      description: input.description.trim().slice(0, 1500),
      state: input.state.trim().slice(0, 60),
      lga: input.lga.trim().slice(0, 80),
      city: input.city.trim().slice(0, 80),
      neighbourhood: input.neighbourhood.trim().slice(0, 80),
      street: (input.street || '').trim().slice(0, 160),
      portfolioImages: input.portfolioImages.slice(0, 12).map((u) => u.trim().slice(0, 1000)),
      approvalStatus: 'pending',
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await updateDoc(doc(db, 'artisans', artisanId), payload);
    if (currentStatus === 'rejected') {
      await updateDoc(doc(db, 'users', artisanId), {
        approvalStatus: 'pending',
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordArtisanInteraction(
  artisanId: string,
  field: 'profileViews' | 'contactClicks',
  currentValue: number
): Promise<void> {
  try {
    await updateDoc(doc(db, 'artisans', artisanId), {
      [field]: currentValue + 1,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking telemetry increment
  }
}

// ============================================================================
// Admin Application Review & Moderation
// ============================================================================

export async function adminReviewArtisan(params: {
  artisan: ArtisanProfile;
  decision: 'approved' | 'rejected' | 'suspended' | 'reactivated';
  reason?: string;
  actorUid: string;
  actorEmail: string;
}): Promise<void> {
  const { artisan, decision, reason, actorUid, actorEmail } = params;
  const targetStatus: ApprovalStatus =
    decision === 'reactivated' ? 'approved' : decision;

  try {
    const updatePayload: Record<string, unknown> = {
      approvalStatus: targetStatus,
      reviewedAt: serverTimestamp(),
      reviewedBy: actorUid,
      updatedAt: serverTimestamp(),
    };

    if (decision === 'rejected') {
      updatePayload.rejectionReason = (reason || 'Please review your application details and resubmit.').slice(0, 600);
    } else if (decision === 'suspended') {
      updatePayload.suspensionReason = (reason || 'Suspended by administrator review.').slice(0, 600);
    } else if (decision === 'approved' || decision === 'reactivated') {
      updatePayload.rejectionReason = '';
      updatePayload.suspensionReason = '';
    }

    await updateDoc(doc(db, 'artisans', artisan.artisanId), updatePayload);
    await updateDoc(doc(db, 'users', artisan.uid), {
      approvalStatus: targetStatus,
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);

    const notifTitleMap: Record<typeof decision, string> = {
      approved: 'Application Approved — Profile Now Live',
      rejected: 'Application Requires Updates',
      suspended: 'Artisan Profile Suspended',
      reactivated: 'Artisan Profile Reactivated',
    };

    const notifMessageMap: Record<typeof decision, string> = {
      approved:
        'Congratulations! Your NaijaArtisans profile has been approved and is now visible to customers searching in your area.',
      rejected: `Your artisan application was not approved yet. Reason: ${reason || 'Please update your details and resubmit.'}`,
      suspended: `Your artisan profile has been suspended from public search. Reason: ${reason || 'Policy review.'}`,
      reactivated:
        'Your artisan profile has been reactivated and restored to public search listings.',
    };

    await createNotification({
      userId: artisan.uid,
      title: notifTitleMap[decision],
      message: notifMessageMap[decision],
    });

    await writeAuditLog({
      action: `artisan_${decision}`,
      targetType: 'artisan',
      targetId: artisan.artisanId,
      actorUid,
      actorEmail,
      reason: reason || `Decision: ${decision}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `artisans/${artisan.artisanId}`);
  }
}

export async function adminApprovePendingRevision(
  artisan: ArtisanProfile,
  approve: boolean,
  actorUid: string,
  actorEmail: string,
  reason?: string
): Promise<void> {
  try {
    if (approve && artisan.pendingRevision) {
      const rev = artisan.pendingRevision;
      await updateDoc(doc(db, 'artisans', artisan.artisanId), {
        fullName: rev.fullName || artisan.fullName,
        phoneNumber: rev.phoneNumber || artisan.phoneNumber,
        whatsappNumber: rev.whatsappNumber || artisan.whatsappNumber,
        email: rev.email ?? artisan.email ?? '',
        showEmailPublicly: rev.showEmailPublicly ?? artisan.showEmailPublicly ?? false,
        categoryId: rev.categoryId || artisan.categoryId,
        categoryName: rev.categoryName || artisan.categoryName || '',
        occupation: rev.occupation || artisan.occupation,
        additionalSkills: rev.additionalSkills || artisan.additionalSkills,
        experienceYears: rev.experienceYears ?? artisan.experienceYears,
        description: rev.description || artisan.description,
        state: rev.state || artisan.state,
        lga: rev.lga || artisan.lga,
        city: rev.city || artisan.city,
        neighbourhood: rev.neighbourhood || artisan.neighbourhood,
        street: rev.street ?? artisan.street ?? '',
        hasPendingRevision: false,
        pendingRevision: {},
        reviewedAt: serverTimestamp(),
        reviewedBy: actorUid,
        updatedAt: serverTimestamp(),
      });
      await createNotification({
        userId: artisan.uid,
        title: 'Profile Updates Approved',
        message: 'Your submitted profile changes have been reviewed and published to your live listing.',
      });
    } else {
      await updateDoc(doc(db, 'artisans', artisan.artisanId), {
        hasPendingRevision: false,
        pendingRevision: {},
        updatedAt: serverTimestamp(),
      });
      await createNotification({
        userId: artisan.uid,
        title: 'Profile Update Declined',
        message: `Your pending profile edits were not published. ${reason || 'Existing approved profile remains live.'}`,
      });
    }

    await writeAuditLog({
      action: approve ? 'approve_profile_revision' : 'reject_profile_revision',
      targetType: 'artisan',
      targetId: artisan.artisanId,
      actorUid,
      actorEmail,
      reason: reason || (approve ? 'Approved revision' : 'Rejected revision'),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `artisans/${artisan.artisanId}`);
  }
}

// ============================================================================
// Reviews
// ============================================================================

export async function fetchVisibleArtisanReviews(artisanId: string): Promise<Review[]> {
  try {
    const q = query(collection(db, 'reviews'), where('status', '==', 'visible'));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Review)
      .filter((r) => r.artisanId === artisanId)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function fetchCustomerReviews(customerId: string): Promise<Review[]> {
  try {
    const q = query(collection(db, 'reviews'), where('customerId', '==', customerId));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Review)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function fetchAllReviewsForAdmin(): Promise<Review[]> {
  try {
    const snap = await getDocs(collection(db, 'reviews'));
    return snap.docs
      .map((d) => d.data() as Review)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitCustomerReview(params: {
  artisanId: string;
  artisanName: string;
  customerId: string;
  customerName: string;
  rating: number;
  reviewText: string;
}): Promise<void> {
  const reviewId = `${params.artisanId}_${params.customerId}`;
  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      reviewId,
      artisanId: params.artisanId,
      artisanName: params.artisanName.slice(0, 120),
      customerId: params.customerId,
      customerName: params.customerName.slice(0, 120),
      rating: Math.max(1, Math.min(5, Math.round(params.rating))),
      reviewText: params.reviewText.trim().slice(0, 1000),
      status: 'visible',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
  }
}

export async function adminModerateReview(
  review: Review,
  status: ReviewStatus,
  actorUid: string,
  actorEmail: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reviews', review.reviewId), { status });

    // Recompute artisan rating summary from visible reviews
    const allReviewsSnap = await getDocs(collection(db, 'reviews'));
    const visibleForArtisan = allReviewsSnap.docs
      .map((d) => d.data() as Review)
      .filter((r) => r.artisanId === review.artisanId && r.status === 'visible');

    const count = visibleForArtisan.length;
    const avg =
      count > 0
        ? Number(
            (
              visibleForArtisan.reduce((acc, r) => acc + r.rating, 0) / count
            ).toFixed(1)
          )
        : 0;

    await updateDoc(doc(db, 'artisans', review.artisanId), {
      averageRating: avg,
      reviewCount: count,
      updatedAt: serverTimestamp(),
    });

    await writeAuditLog({
      action: `review_${status}`,
      targetType: 'review',
      targetId: review.reviewId,
      actorUid,
      actorEmail,
      reason: `Review moderation status set to ${status}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${review.reviewId}`);
  }
}

// ============================================================================
// Saved Artisans
// ============================================================================

export async function fetchCustomerSavedArtisans(customerId: string): Promise<SavedArtisan[]> {
  try {
    const q = query(collection(db, 'savedArtisans'), where('customerId', '==', customerId));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as SavedArtisan)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'savedArtisans');
  }
}

export async function saveArtisanForCustomer(customerId: string, artisanId: string): Promise<void> {
  const savedId = `${customerId}_${artisanId}`;
  try {
    await setDoc(doc(db, 'savedArtisans', savedId), {
      savedId,
      customerId,
      artisanId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `savedArtisans/${savedId}`);
  }
}

export async function removeSavedArtisan(customerId: string, artisanId: string): Promise<void> {
  const savedId = `${customerId}_${artisanId}`;
  try {
    await deleteDoc(doc(db, 'savedArtisans', savedId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `savedArtisans/${savedId}`);
  }
}

// ============================================================================
// Reports
// ============================================================================

export async function submitProfileReport(params: {
  artisanId: string;
  artisanName: string;
  customerId: string;
  reason: string;
  description: string;
}): Promise<void> {
  const reportId = makeId('rpt');
  try {
    await setDoc(doc(db, 'reports', reportId), {
      reportId,
      artisanId: params.artisanId,
      artisanName: params.artisanName.slice(0, 120),
      customerId: params.customerId,
      reason: params.reason.trim().slice(0, 120),
      description: params.description.trim().slice(0, 1200),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
  }
}

export async function fetchCustomerReports(customerId: string): Promise<Report[]> {
  try {
    const q = query(collection(db, 'reports'), where('customerId', '==', customerId));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Report)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reports');
  }
}

export async function fetchAllReportsForAdmin(): Promise<Report[]> {
  try {
    const snap = await getDocs(collection(db, 'reports'));
    return snap.docs
      .map((d) => d.data() as Report)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reports');
  }
}

export async function adminUpdateReport(
  reportId: string,
  status: ReportStatus,
  adminDecision: string,
  actorUid: string,
  actorEmail: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      adminDecision: adminDecision.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      action: `report_${status}`,
      targetType: 'report',
      targetId: reportId,
      actorUid,
      actorEmail,
      reason: adminDecision,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

// ============================================================================
// Featured Artisans
// ============================================================================

export async function fetchActiveFeaturedPlacements(): Promise<FeaturedArtisan[]> {
  try {
    const q = query(collection(db, 'featuredArtisans'), where('active', '==', true));
    const snap = await getDocs(q);
    const nowMs = Date.now();
    return snap.docs
      .map((d) => d.data() as FeaturedArtisan)
      .filter((f) => {
        const start = toMillis(f.startDate);
        const end = toMillis(f.endDate);
        return f.active && start <= nowMs && end >= nowMs;
      })
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'featuredArtisans');
  }
}

export async function fetchAllFeaturedPlacementsForAdmin(): Promise<FeaturedArtisan[]> {
  try {
    const snap = await getDocs(collection(db, 'featuredArtisans'));
    return snap.docs
      .map((d) => d.data() as FeaturedArtisan)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'featuredArtisans');
  }
}

export async function adminCreateFeaturedPlacement(params: {
  artisanId: string;
  startDate: Date;
  endDate: Date;
  actorUid: string;
  actorEmail: string;
}): Promise<void> {
  const featuredId = makeId('feat');
  try {
    await setDoc(doc(db, 'featuredArtisans', featuredId), {
      featuredId,
      artisanId: params.artisanId,
      startDate: Timestamp.fromDate(params.startDate),
      endDate: Timestamp.fromDate(params.endDate),
      active: true,
      createdAt: serverTimestamp(),
    });
    await writeAuditLog({
      action: 'create_featured_placement',
      targetType: 'featuredArtisan',
      targetId: featuredId,
      actorUid: params.actorUid,
      actorEmail: params.actorEmail,
      reason: `Featured artisan ${params.artisanId} until ${params.endDate.toISOString().slice(0, 10)}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `featuredArtisans/${featuredId}`);
  }
}

export async function adminToggleFeaturedPlacement(
  featuredId: string,
  active: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'featuredArtisans', featuredId), { active });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `featuredArtisans/${featuredId}`);
  }
}

export async function adminDeleteFeaturedPlacement(featuredId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'featuredArtisans', featuredId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `featuredArtisans/${featuredId}`);
  }
}

// ============================================================================
// Notifications, Announcements & Audit Logs
// ============================================================================

export async function createNotification(params: {
  userId: string;
  title: string;
  message: string;
}): Promise<void> {
  const notificationId = makeId('ntf');
  try {
    await setDoc(doc(db, 'notifications', notificationId), {
      notificationId,
      userId: params.userId,
      title: params.title.trim().slice(0, 140),
      message: params.message.trim().slice(0, 600),
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${notificationId}`);
  }
}

export async function fetchUserNotifications(userId: string): Promise<AppNotification[]> {
  try {
    const q = query(collection(db, 'notifications'), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as AppNotification)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function fetchActiveAnnouncements(audience?: 'artisans' | 'customers'): Promise<Announcement[]> {
  try {
    const q = query(collection(db, 'announcements'), where('active', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Announcement)
      .filter((a) => !audience || a.audience === 'all' || a.audience === audience)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'announcements');
  }
}

export async function fetchAllAnnouncementsForAdmin(): Promise<Announcement[]> {
  try {
    const snap = await getDocs(collection(db, 'announcements'));
    return snap.docs
      .map((d) => d.data() as Announcement)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'announcements');
  }
}

export async function adminSaveAnnouncement(params: {
  title: string;
  message: string;
  audience: 'all' | 'artisans' | 'customers';
  active: boolean;
  createdBy: string;
}): Promise<void> {
  const announcementId = makeId('ann');
  try {
    await setDoc(doc(db, 'announcements', announcementId), {
      announcementId,
      title: params.title.trim().slice(0, 140),
      message: params.message.trim().slice(0, 1200),
      audience: params.audience,
      active: params.active,
      createdBy: params.createdBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `announcements/${announcementId}`);
  }
}

export async function adminToggleAnnouncement(announcementId: string, active: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'announcements', announcementId), { active });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `announcements/${announcementId}`);
  }
}

export async function adminDeleteAnnouncement(announcementId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'announcements', announcementId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `announcements/${announcementId}`);
  }
}

export async function writeAuditLog(params: {
  action: string;
  targetType: string;
  targetId: string;
  actorUid: string;
  actorEmail?: string;
  reason?: string;
}): Promise<void> {
  const logId = makeId('log');
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      logId,
      action: params.action.slice(0, 80),
      targetType: params.targetType.slice(0, 60),
      targetId: params.targetId.slice(0, 128),
      actorUid: params.actorUid,
      actorEmail: (params.actorEmail || '').slice(0, 180),
      reason: (params.reason || '').slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export async function fetchAuditLogsForAdmin(): Promise<AuditLog[]> {
  try {
    const snap = await getDocs(collection(db, 'auditLogs'));
    return snap.docs
      .map((d) => d.data() as AuditLog)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}
