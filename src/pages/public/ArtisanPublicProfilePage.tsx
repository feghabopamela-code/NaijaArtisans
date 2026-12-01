import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Flag,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
  Star,
  User,
} from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import {
  fetchArtisanById,
  fetchCustomerSavedArtisans,
  fetchVisibleArtisanReviews,
  recordArtisanInteraction,
  removeSavedArtisan,
  saveArtisanForCustomer,
  submitCustomerReview,
  submitProfileReport,
} from '../../services/firestoreService';
import {
  formatTimestamp,
  isSafeImageUrl,
  toTelLink,
  toWhatsAppLink,
} from '../../lib/utils';
import type { ArtisanProfile, Review } from '../../types';

export function ArtisanPublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { firebaseUser, userProfile, role, emailVerified } = useAuth();

  const [artisan, setArtisan] = useState<ArtisanProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notAccessible, setNotAccessible] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  // Report modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading information');
  const [reportDesc, setReportDesc] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportFeedback, setReportFeedback] = useState('');

  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) {
        setNotAccessible(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      setNotAccessible(false);
      try {
        const profile = await fetchArtisanById(id);
        if (!active) return;
        if (!profile || profile.approvalStatus !== 'approved') {
          setNotAccessible(true);
          setLoading(false);
          return;
        }
        setArtisan(profile);

        // Track real view for verified signed-in users
        if (firebaseUser?.emailVerified && firebaseUser.uid !== profile.uid) {
          void recordArtisanInteraction(profile.artisanId, 'profileViews', profile.profileViews || 0);
        }

        const visibleReviews = await fetchVisibleArtisanReviews(profile.artisanId).catch(() => []);
        if (active) setReviews(visibleReviews);

        if (firebaseUser && role === 'customer') {
          const saved = await fetchCustomerSavedArtisans(firebaseUser.uid).catch(() => []);
          if (active) {
            setIsSaved(saved.some((s) => s.artisanId === profile.artisanId));
          }
        }
      } catch {
        if (active) setNotAccessible(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, firebaseUser, role]);

  const handleToggleSave = async () => {
    if (!firebaseUser || !artisan) return;
    if (!emailVerified) return;
    if (isSaved) {
      await removeSavedArtisan(firebaseUser.uid, artisan.artisanId);
      setIsSaved(false);
    } else {
      await saveArtisanForCustomer(firebaseUser.uid, artisan.artisanId);
      setIsSaved(true);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userProfile || !artisan) return;
    if (firebaseUser.uid === artisan.uid) {
      setReviewMsg('You cannot submit a review on your own profile.');
      return;
    }
    if (reviewText.trim().length < 10) {
      setReviewMsg('Please write at least 10 characters in your review.');
      return;
    }
    setReviewBusy(true);
    setReviewMsg('');
    try {
      await submitCustomerReview({
        artisanId: artisan.artisanId,
        artisanName: artisan.fullName,
        customerId: firebaseUser.uid,
        customerName: userProfile.fullName,
        rating,
        reviewText,
      });
      setReviewText('');
      setReviewMsg('Thank you! Your review has been published.');
      const updated = await fetchVisibleArtisanReviews(artisan.artisanId);
      setReviews(updated);
    } catch {
      setReviewMsg('You may have already reviewed this artisan or need email verification.');
    } finally {
      setReviewBusy(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !artisan) return;
    if (reportDesc.trim().length < 10) {
      setReportFeedback('Please enter at least 10 characters describing the issue.');
      return;
    }
    setReportBusy(true);
    setReportFeedback('');
    try {
      await submitProfileReport({
        artisanId: artisan.artisanId,
        artisanName: artisan.fullName,
        customerId: firebaseUser.uid,
        reason: reportReason,
        description: reportDesc,
      });
      setReportDesc('');
      setReportFeedback('Report submitted. Our administrator team will review it promptly.');
    } catch {
      setReportFeedback('Unable to submit report. Verify your email address and try again.');
    } finally {
      setReportBusy(false);
    }
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const alreadyReviewed = Boolean(
    firebaseUser && reviews.some((r) => r.customerId === firebaseUser.uid)
  );

  return (
    <PublicLayout>
      <SEO
        title={artisan ? `${artisan.fullName} — ${artisan.occupation}` : 'Artisan Profile'}
        description={
          artisan
            ? `${artisan.occupation} serving ${artisan.neighbourhood}, ${artisan.lga}, ${artisan.state}.`
            : 'View vetted artisan profile on NaijaArtisans.'
        }
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/find-artisans"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Find Artisans
        </Link>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 h-96 animate-pulse" />
        ) : notAccessible || !artisan ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto mb-3" />
            <h1 className="text-xl font-bold text-navy-900">Profile Unavailable</h1>
            <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
              This artisan profile does not exist or is not currently approved for public viewing.
            </p>
            <Link
              to="/find-artisans"
              className="mt-5 inline-flex px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg"
            >
              Browse Approved Artisans
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Profile Header Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  {isSafeImageUrl(artisan.profileImage) ? (
                    <img
                      src={artisan.profileImage}
                      alt={artisan.fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-navy-900 text-white flex items-center justify-center">
                      <User className="w-12 h-12 text-slate-300" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-1.5">
                    <span>{artisan.categoryName || artisan.occupation}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        artisan.availabilityStatus === 'available'
                          ? 'text-emerald-700 font-semibold'
                          : artisan.availabilityStatus === 'busy'
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-500'
                      }
                    >
                      {artisan.availabilityStatus === 'available'
                        ? 'Available now'
                        : artisan.availabilityStatus === 'busy'
                          ? 'Currently busy'
                          : 'Unavailable'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {artisan.experienceYears} yrs experience
                    </span>
                    {avgRating && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {avgRating} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                    {artisan.fullName}
                  </h1>
                  <p className="text-base font-medium text-teal-700 mt-1">{artisan.occupation}</p>

                  <div className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      {artisan.street ? `${artisan.street}, ` : ''}
                      {artisan.neighbourhood}, {artisan.city}, {artisan.lga}, {artisan.state}
                    </span>
                  </div>

                  {artisan.showEmailPublicly && artisan.email && (
                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{artisan.email}</span>
                    </div>
                  )}

                  {/* Direct Actions */}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={toTelLink(artisan.phoneNumber)}
                      onClick={() => {
                        if (emailVerified) {
                          void recordArtisanInteraction(
                            artisan.artisanId,
                            'contactClicks',
                            artisan.contactClicks || 0
                          );
                        }
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white rounded-lg transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      Call {artisan.phoneNumber}
                    </a>
                    <a
                      href={toWhatsAppLink(
                        artisan.whatsappNumber || artisan.phoneNumber,
                        artisan.fullName
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (emailVerified) {
                          void recordArtisanInteraction(
                            artisan.artisanId,
                            'contactClicks',
                            artisan.contactClicks || 0
                          );
                        }
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Chat on WhatsApp
                    </a>

                    {firebaseUser && role === 'customer' && emailVerified && (
                      <button
                        type="button"
                        onClick={() => void handleToggleSave()}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border rounded-lg transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-rose-50 border-rose-200 text-rose-700'
                            : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-600 text-rose-600' : ''}`} />
                        {isSaved ? 'Saved' : 'Save Artisan'}
                      </button>
                    )}

                    {firebaseUser && emailVerified && firebaseUser.uid !== artisan.uid && (
                      <button
                        type="button"
                        onClick={() => setReportOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-600 hover:text-rose-700 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        Report Profile
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <h2 className="text-base font-bold text-navy-900 mb-2">About This Professional</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {artisan.description}
                  </p>
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy-900 mb-2">Additional Skills</h2>
                  {artisan.additionalSkills && artisan.additionalSkills.length > 0 ? (
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {artisan.additionalSkills.map((skill) => (
                        <li key={skill} className="flex items-center gap-2">
                          <span className="text-teal-600 font-bold">·</span>
                          <span>{skill}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">No additional skills listed.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Portfolio Gallery */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
              <h2 className="text-lg font-bold text-navy-900 mb-4">Work Portfolio</h2>
              {artisan.portfolioImages && artisan.portfolioImages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {artisan.portfolioImages.map((imgUrl, idx) => (
                    <button
                      key={imgUrl + idx}
                      type="button"
                      onClick={() => setLightboxImg(imgUrl)}
                      className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer hover:opacity-95"
                    >
                      <img
                        src={imgUrl}
                        alt={`${artisan.fullName} completed work ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No portfolio photographs uploaded yet by this artisan.
                </p>
              )}
            </div>

            {/* Reviews Section */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-navy-900">Customer Reviews</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {reviews.length === 0
                      ? 'No customer reviews yet.'
                      : `${reviews.length} verified customer ${reviews.length === 1 ? 'review' : 'reviews'} · Average ${avgRating}/5`}
                  </p>
                </div>
              </div>

              {firebaseUser && role === 'customer' && emailVerified && !alreadyReviewed && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4"
                >
                  <h3 className="text-sm font-bold text-navy-900">Write a Review</h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Rating (1 to 5 stars)
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setRating(starVal)}
                          className="p-1 cursor-pointer"
                          aria-label={`Rate ${starVal} stars`}
                        >
                          <Star
                            className={`w-6 h-6 ${
                              starVal <= rating
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="review-text"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Your Experience
                    </label>
                    <textarea
                      id="review-text"
                      rows={3}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share punctuality, workmanship, and communication feedback..."
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                  </div>
                  {reviewMsg && <p className="text-xs text-teal-800 font-medium">{reviewMsg}</p>}
                  <button
                    type="submit"
                    disabled={reviewBusy}
                    className="px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer disabled:opacity-60"
                  >
                    {reviewBusy ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {!firebaseUser && (
                <p className="text-xs text-slate-600">
                  <Link to="/login" className="font-semibold text-teal-700 underline">
                    Sign in as a customer
                  </Link>{' '}
                  to save this artisan, submit a review, or report a profile.
                </p>
              )}

              {reviews.length > 0 && (
                <div className="divide-y divide-slate-100">
                  {reviews.map((rev) => (
                    <div key={rev.reviewId} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-bold text-navy-900">{rev.customerName}</span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          {formatTimestamp(rev.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{rev.reviewText}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <img
            src={lightboxImg}
            alt="Portfolio full view"
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-navy-900 mb-2">Report Artisan Profile</h3>
            <p className="text-xs text-slate-600 mb-4">
              Reports are reviewed directly by NaijaArtisans administrators.
            </p>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Misleading information">Misleading information</option>
                  <option value="Unreachable or invalid contact">Unreachable or invalid contact</option>
                  <option value="Unprofessional conduct">Unprofessional conduct</option>
                  <option value="Suspected impersonation or fraud">Suspected impersonation or fraud</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Details</label>
                <textarea
                  rows={3}
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Describe the issue clearly..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              {reportFeedback && <p className="text-xs text-teal-800 font-medium">{reportFeedback}</p>}
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={reportBusy}
                  className="px-4 py-2 text-xs font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
                >
                  {reportBusy ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
