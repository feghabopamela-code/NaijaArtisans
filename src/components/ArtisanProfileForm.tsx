import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, Plus, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  resubmitArtisanApplication,
  submitNewArtisanApplication,
} from '../services/firestoreService';
import { uploadValidatedImage } from '../services/storageService';
import {
  NIGERIA_LOCATIONS,
  type ArtisanProfile,
  type Category,
} from '../types';

export interface ArtisanProfilePrefill {
  fullName?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  categoryId?: string;
  occupation?: string;
  additionalSkills?: string[];
  experienceYears?: number;
  description?: string;
  state?: string;
  lga?: string;
  city?: string;
  neighbourhood?: string;
  street?: string;
}

interface ArtisanProfileFormProps {
  categories: Category[];
  existingProfile: ArtisanProfile | null;
  prefill?: ArtisanProfilePrefill | null;
  onSubmitted: () => void | Promise<void>;
}

export function ArtisanProfileForm({
  categories,
  existingProfile,
  prefill,
  onSubmitted,
}: ArtisanProfileFormProps) {
  const { firebaseUser, userProfile, emailVerified } = useAuth();

  const [fullName, setFullName] = useState(
    existingProfile?.fullName || prefill?.fullName || userProfile?.fullName || ''
  );
  const [phoneNumber, setPhoneNumber] = useState(
    existingProfile?.phoneNumber || prefill?.phoneNumber || userProfile?.phoneNumber || ''
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    existingProfile?.whatsappNumber ||
      prefill?.whatsappNumber ||
      prefill?.phoneNumber ||
      userProfile?.phoneNumber ||
      ''
  );
  const [email, setEmail] = useState(
    existingProfile?.email || userProfile?.email || firebaseUser?.email || ''
  );
  const [showEmailPublicly, setShowEmailPublicly] = useState(
    Boolean(existingProfile?.showEmailPublicly)
  );
  const [categoryId, setCategoryId] = useState(
    existingProfile?.categoryId || prefill?.categoryId || categories[0]?.categoryId || ''
  );
  const [occupation, setOccupation] = useState(
    existingProfile?.occupation || prefill?.occupation || ''
  );
  const [skillsInput, setSkillsInput] = useState('');
  const [additionalSkills, setAdditionalSkills] = useState<string[]>(
    existingProfile?.additionalSkills || prefill?.additionalSkills || []
  );
  const [experienceYears, setExperienceYears] = useState<number>(
    existingProfile?.experienceYears ?? prefill?.experienceYears ?? 2
  );
  const [description, setDescription] = useState(
    existingProfile?.description || prefill?.description || ''
  );

  const [stateName, setStateName] = useState(
    existingProfile?.state || prefill?.state || 'Rivers State'
  );
  const [lga, setLga] = useState(existingProfile?.lga || prefill?.lga || 'Obio/Akpor');
  const [city, setCity] = useState(existingProfile?.city || prefill?.city || 'Port Harcourt');
  const [neighbourhood, setNeighbourhood] = useState(
    existingProfile?.neighbourhood || prefill?.neighbourhood || 'Woji'
  );
  const [street, setStreet] = useState(existingProfile?.street || prefill?.street || '');

  const [profileImage, setProfileImage] = useState(
    existingProfile?.profileImage || userProfile?.profileImage || ''
  );
  const [portfolioImages, setPortfolioImages] = useState<string[]>(
    existingProfile?.portfolioImages || []
  );

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
  const [reviewStep, setReviewStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0].categoryId);
    }
  }, [categoryId, categories]);

  const selectedStateObj = useMemo(
    () => NIGERIA_LOCATIONS.find((s) => s.name === stateName) || NIGERIA_LOCATIONS[0],
    [stateName]
  );

  const selectedLgaObj = useMemo(
    () =>
      selectedStateObj.lgas.find((item) => item.name === lga) ||
      selectedStateObj.lgas[0],
    [selectedStateObj, lga]
  );

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const st = NIGERIA_LOCATIONS.find((s) => s.name === nextState);
    if (st && st.lgas[0]) {
      setLga(st.lgas[0].name);
      setCity(st.lgas[0].cities[0] || '');
      setNeighbourhood(st.lgas[0].neighbourhoods[0] || '');
    }
  };

  const handleLgaChange = (nextLga: string) => {
    setLga(nextLga);
    const found = selectedStateObj.lgas.find((item) => item.name === nextLga);
    if (found) {
      setCity(found.cities[0] || '');
      setNeighbourhood(found.neighbourhoods[0] || '');
    }
  };

  const addSkill = () => {
    const clean = skillsInput.trim();
    if (!clean) return;
    if (additionalSkills.length >= 15) {
      setError('You can add up to 15 additional skills.');
      return;
    }
    if (!additionalSkills.includes(clean)) {
      setAdditionalSkills([...additionalSkills, clean.slice(0, 60)]);
    }
    setSkillsInput('');
  };

  const handleProfileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setError('');
    setUploadingAvatar(true);
    try {
      const res = await uploadValidatedImage(file, 'profiles', firebaseUser.uid);
      setProfileImage(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload profile photo.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !firebaseUser) return;
    setError('');
    setUploadingPortfolio(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, 12 - portfolioImages.length)) {
        const res = await uploadValidatedImage(file, 'portfolios', firebaseUser.uid);
        uploaded.push(res.url);
      }
      setPortfolioImages((prev) => [...prev, ...uploaded].slice(0, 12));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload portfolio photo.');
    } finally {
      setUploadingPortfolio(false);
    }
  };

  const isSuspended = existingProfile?.approvalStatus === 'suspended';

  const validateForm = (): string | null => {
    if (isSuspended) {
      return 'Your artisan profile is currently suspended and cannot be resubmitted until reviewed by an administrator.';
    }
    if (!emailVerified) {
      return 'Please verify your email address before submitting your artisan profile.';
    }
    if (categories.length === 0) {
      return 'Service categories have not been initialized yet by an administrator.';
    }
    if (fullName.trim().length < 2) return 'Please enter your full name.';
    if (phoneNumber.trim().length < 7) return 'Please enter a valid phone number.';
    if (whatsappNumber.trim().length < 7) return 'Please enter a valid WhatsApp number.';
    if (!categoryId) return 'Please select a service category.';
    if (occupation.trim().length < 2) return 'Please enter your primary occupation.';
    if (description.trim().length < 20) {
      return 'Professional description must be at least 20 characters.';
    }
    if (!stateName || !lga || !city || !neighbourhood) {
      return 'Please complete all structured location fields.';
    }
    return null;
  };

  const handlePreviewStep = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateForm();
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setError('');
    setReviewStep(true);
  };

  const handleFinalSubmit = async () => {
    if (!firebaseUser) return;
    const validationErr = validateForm();
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccessMsg('');

    const selectedCat = categories.find((c) => c.categoryId === categoryId);
    const basePayload = {
      fullName,
      phoneNumber,
      whatsappNumber,
      email,
      showEmailPublicly,
      profileImage,
      categoryId,
      categoryName: selectedCat?.name || occupation,
      occupation,
      additionalSkills,
      experienceYears,
      description,
      state: stateName,
      lga,
      city,
      neighbourhood,
      street,
      portfolioImages,
    };

    try {
      if (!existingProfile) {
        await submitNewArtisanApplication({
          uid: firebaseUser.uid,
          ...basePayload,
        });
        setSuccessMsg(
          'Your profile has been submitted successfully and is awaiting administrator approval. You will be notified when your application has been reviewed.'
        );
      } else {
        await resubmitArtisanApplication(
          existingProfile.artisanId,
          basePayload,
          existingProfile.approvalStatus
        );
        setSuccessMsg(
          existingProfile.approvalStatus === 'approved'
            ? 'Your profile changes have been submitted for administrator review. Your existing approved listing remains active while changes are reviewed.'
            : 'Your profile has been submitted successfully and is awaiting administrator approval. You will be notified when your application has been reviewed.'
        );
      }
      setReviewStep(false);
      await onSubmitted();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save artisan profile. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successMsg) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-bold text-emerald-950">Submission Received</h3>
            <p className="text-sm text-emerald-900 mt-1 leading-relaxed">{successMsg}</p>
          </div>
        </div>
      </div>
    );
  }

  if (reviewStep) {
    const selectedCat = categories.find((c) => c.categoryId === categoryId);
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Review Your Application Before Submitting</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Confirm your trade details, contact numbers, and service area.
            </p>
          </div>
          <Eye className="w-5 h-5 text-teal-600" />
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500">Identity & Contact</p>
            <p className="font-semibold text-navy-900">{fullName}</p>
            <p className="text-slate-700">Phone: {phoneNumber}</p>
            <p className="text-slate-700">WhatsApp: {whatsappNumber}</p>
            <p className="text-slate-700">
              Email: {email || '—'} ({showEmailPublicly ? 'Public' : 'Private'})
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500">Trade & Experience</p>
            <p className="font-semibold text-navy-900">{occupation}</p>
            <p className="text-slate-700">Category: {selectedCat?.name || categoryId}</p>
            <p className="text-slate-700 tabular-nums">Experience: {experienceYears} years</p>
            <p className="text-slate-700">
              Additional skills: {additionalSkills.length > 0 ? additionalSkills.join(', ') : 'None'}
            </p>
          </div>
          <div className="md:col-span-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Structured Service Location</p>
            <p className="text-slate-800">
              {street ? `${street}, ` : ''}
              {neighbourhood}, {city}, {lga}, {stateName}
            </p>
          </div>
          <div className="md:col-span-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Professional Summary</p>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">{description}</p>
          </div>
          <div className="md:col-span-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500">
              Uploaded Media ({portfolioImages.length} portfolio photos)
            </p>
            <div className="flex flex-wrap gap-3">
              {profileImage && (
                <img
                  src={profileImage}
                  alt="Profile preview"
                  className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                />
              )}
              {portfolioImages.map((img, i) => (
                <img
                  key={img + i}
                  src={img}
                  alt={`Portfolio preview ${i + 1}`}
                  className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setReviewStep(false)}
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Back to Edit
          </button>
          <button
            type="button"
            onClick={() => void handleFinalSubmit()}
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Submitting Application...' : 'Confirm & Submit for Approval'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handlePreviewStep} className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-lg">
          {error}
        </div>
      )}

      {isSuspended && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-900 text-xs rounded-lg">
          Your artisan listing is currently suspended ({existingProfile?.suspensionReason || 'Administrator review'}). Your account has not been deleted; please contact support to request reactivation.
        </div>
      )}

      {!emailVerified && !isSuspended && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-950 text-xs rounded-lg">
          You can complete your details below now. Verify your email address using the banner above before submitting your profile for administrator approval.
        </div>
      )}

      {existingProfile?.approvalStatus === 'approved' && (
        <div className="p-3.5 bg-navy-50 border border-navy-100 text-navy-900 text-xs rounded-lg">
          Your profile is currently live and approved. Any material changes saved here are submitted
          for administrator moderation while your current profile remains visible.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="artisan-fullname" className="block text-sm font-medium text-slate-700 mb-1.5">
            Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="artisan-fullname"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="artisan-occupation" className="block text-sm font-medium text-slate-700 mb-1.5">
            Primary Occupation <span className="text-rose-600">*</span>
          </label>
          <input
            id="artisan-occupation"
            type="text"
            required
            placeholder="e.g. Residential Electrician"
            value={occupation}
            onChange={(e) => setOccupation(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="artisan-category" className="block text-sm font-medium text-slate-700 mb-1.5">
            Service Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="artisan-category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
          >
            {categories.length === 0 ? (
              <option value="">Categories awaiting admin initialization</option>
            ) : (
              categories.map((c) => (
                <option key={c.categoryId} value={c.categoryId}>
                  {c.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label htmlFor="artisan-exp" className="block text-sm font-medium text-slate-700 mb-1.5">
            Years of Experience <span className="text-rose-600">*</span>
          </label>
          <input
            id="artisan-exp"
            type="number"
            min={0}
            max={70}
            required
            value={experienceYears}
            onChange={(e) => setExperienceYears(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="artisan-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
            Phone Number <span className="text-rose-600">*</span>
          </label>
          <input
            id="artisan-phone"
            type="tel"
            required
            placeholder="0803 000 0000"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="artisan-whatsapp" className="block text-sm font-medium text-slate-700 mb-1.5">
            WhatsApp Number <span className="text-rose-600">*</span>
          </label>
          <input
            id="artisan-whatsapp"
            type="tel"
            required
            placeholder="0803 000 0000"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="artisan-email" className="block text-sm font-medium text-slate-700 mb-1.5">
              Contact Email
            </label>
            <input
              id="artisan-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 pb-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showEmailPublicly}
              onChange={(e) => setShowEmailPublicly(e.target.checked)}
              className="rounded border-slate-300 text-teal-600 focus:ring-teal-600"
            />
            Display email address on my public profile
          </label>
        </div>

        {/* Additional Skills */}
        <div className="md:col-span-2">
          <label htmlFor="artisan-skill-input" className="block text-sm font-medium text-slate-700 mb-1.5">
            Additional Skills
          </label>
          <div className="flex gap-2">
            <input
              id="artisan-skill-input"
              type="text"
              placeholder="e.g. Solar Inverter Setup"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={addSkill}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-navy-900 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          {additionalSkills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2.5">
              {additionalSkills.map((sk) => (
                <span
                  key={sk}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md"
                >
                  {sk}
                  <button
                    type="button"
                    onClick={() =>
                      setAdditionalSkills((prev) => prev.filter((item) => item !== sk))
                    }
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label={`Remove ${sk}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label htmlFor="artisan-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
            Short Professional Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="artisan-desc"
            rows={4}
            required
            minLength={20}
            maxLength={1500}
            placeholder="Describe your training, tools, typical projects, and service standards (minimum 20 characters)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        {/* Structured Location */}
        <div>
          <label htmlFor="artisan-state" className="block text-sm font-medium text-slate-700 mb-1.5">
            State <span className="text-rose-600">*</span>
          </label>
          <select
            id="artisan-state"
            value={stateName}
            onChange={(e) => handleStateChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
          >
            {NIGERIA_LOCATIONS.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="artisan-lga" className="block text-sm font-medium text-slate-700 mb-1.5">
            Local Government Area (LGA) <span className="text-rose-600">*</span>
          </label>
          <select
            id="artisan-lga"
            value={lga}
            onChange={(e) => handleLgaChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
          >
            {selectedStateObj.lgas.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="artisan-city" className="block text-sm font-medium text-slate-700 mb-1.5">
            City or Town <span className="text-rose-600">*</span>
          </label>
          <input
            id="artisan-city"
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            list="city-suggestions"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
          <datalist id="city-suggestions">
            {selectedLgaObj.cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="artisan-neighbourhood" className="block text-sm font-medium text-slate-700 mb-1.5">
            Neighbourhood <span className="text-rose-600">*</span>
          </label>
          <input
            id="artisan-neighbourhood"
            type="text"
            required
            value={neighbourhood}
            onChange={(e) => setNeighbourhood(e.target.value)}
            list="neighbourhood-suggestions"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
          <datalist id="neighbourhood-suggestions">
            {selectedLgaObj.neighbourhoods.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="artisan-street" className="block text-sm font-medium text-slate-700 mb-1.5">
            Street or Area Description (Optional)
          </label>
          <input
            id="artisan-street"
            type="text"
            placeholder="e.g. Off Peter Odili Road, near Market Junction"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        {/* Profile Photo Upload */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Profile Photograph (JPEG, PNG, WebP · max 3 MB)
          </label>
          <div className="flex items-center gap-4">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-400 shrink-0">
                No photo
              </div>
            )}
            <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleProfileUpload}
                disabled={uploadingAvatar}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {/* Portfolio Photos Upload */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Portfolio Work Photos ({portfolioImages.length}/12)
          </label>
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploadingPortfolio ? 'Uploading...' : 'Add Work Photos'}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePortfolioUpload}
              disabled={uploadingPortfolio || portfolioImages.length >= 12}
              className="sr-only"
            />
          </label>
          {portfolioImages.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {portfolioImages.map((img, idx) => (
                <div key={img + idx} className="relative group">
                  <img
                    src={img}
                    alt={`Work sample ${idx + 1}`}
                    className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPortfolioImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-0.5 cursor-pointer"
                    aria-label="Remove portfolio photo"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={uploadingAvatar || uploadingPortfolio || isSuspended}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          Review Application
        </button>
      </div>
    </form>
  );
}
