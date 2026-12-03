import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  MailCheck,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { ArtisanProfilePrefill } from '../../components/ArtisanProfileForm';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../lib/firebase';
import {
  fetchArtisanById,
  fetchCategories,
  submitNewArtisanApplication,
} from '../../services/firestoreService';
import {
  DEFAULT_CATEGORIES,
  NIGERIA_LOCATIONS,
  type Category,
  type UserRole,
} from '../../types';

interface RegistrationConfirmationState {
  role: UserRole;
  email: string;
  verificationSent: boolean;
  verificationError?: string;
  prefill: ArtisanProfilePrefill | null;
}

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'artisan' ? 'artisan' : 'customer';

  const [accountType, setAccountType] = useState<'customer' | 'artisan'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Artisan trade details & skills
  const [categories, setCategories] = useState<Category[]>(() =>
    DEFAULT_CATEGORIES.map((c) => ({ ...c, active: true }))
  );
  const [categoryId, setCategoryId] = useState(DEFAULT_CATEGORIES[0].categoryId);
  const [occupation, setOccupation] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState<number>(2);
  const [skillsInput, setSkillsInput] = useState('');
  const [additionalSkills, setAdditionalSkills] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  const [stateName, setStateName] = useState('Rivers State');
  const [lga, setLga] = useState('Obio/Akpor');
  const [city, setCity] = useState('Port Harcourt');
  const [neighbourhood, setNeighbourhood] = useState('Woji');
  const [street, setStreet] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<RegistrationConfirmationState | null>(null);
  const [resendBusy, setResendBusy] = useState(false);
  const [refreshBusy, setRefreshBusy] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{ text: string; isError: boolean } | null>(
    null
  );

  const {
    firebaseUser,
    userProfile,
    emailVerified,
    resendCooldown,
    registerWithEmail,
    loginWithGoogle,
    upgradeToArtisan,
    resendVerificationEmail,
    refreshAuthAndProfile,
    logout,
  } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'artisan' || paramRole === 'customer') {
      setAccountType(paramRole);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetchCategories(true)
      .then((cats) => {
        if (!active || cats.length === 0) return;
        setCategories(cats);
        setCategoryId((prev) => prev || cats[0].categoryId);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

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
      setAdditionalSkills((prev) => [...prev, clean.slice(0, 60)]);
    }
    setSkillsInput('');
  };

  const buildPrefill = (fallbackName?: string, fallbackPhone?: string): ArtisanProfilePrefill => ({
    fullName: fullName.trim() || fallbackName || '',
    phoneNumber: phoneNumber.trim() || fallbackPhone || '',
    whatsappNumber: whatsappNumber.trim() || phoneNumber.trim() || fallbackPhone || '',
    categoryId,
    occupation: occupation.trim(),
    additionalSkills,
    experienceYears,
    description: description.trim(),
    state: stateName,
    lga,
    city: city.trim(),
    neighbourhood: neighbourhood.trim(),
    street: street.trim(),
  });

  const maybeSubmitArtisanDetails = async (params: {
    uid: string;
    email?: string;
    fallbackName?: string;
    fallbackPhone?: string;
    profileImage?: string;
  }): Promise<boolean> => {
    const resolvedWhatsapp = whatsappNumber.trim() || phoneNumber.trim() || params.fallbackPhone || '';
    const resolvedPhone = phoneNumber.trim() || params.fallbackPhone || resolvedWhatsapp;
    const resolvedName = fullName.trim() || params.fallbackName || '';

    const hasCompleteTradeDetails =
      occupation.trim().length >= 2 &&
      description.trim().length >= 20 &&
      resolvedPhone.length >= 7 &&
      resolvedName.length >= 2 &&
      Boolean(categoryId && stateName && lga && city.trim() && neighbourhood.trim());

    if (!hasCompleteTradeDetails || !auth.currentUser?.emailVerified) {
      return false;
    }

    const existing = await fetchArtisanById(params.uid).catch(() => null);
    if (existing) return false;

    const selectedCat = categories.find((c) => c.categoryId === categoryId);
    await submitNewArtisanApplication({
      uid: params.uid,
      fullName: resolvedName,
      phoneNumber: resolvedPhone,
      whatsappNumber: resolvedWhatsapp,
      email: params.email || '',
      showEmailPublicly: false,
      profileImage: params.profileImage || '',
      categoryId,
      categoryName: selectedCat?.name || occupation.trim(),
      occupation: occupation.trim(),
      additionalSkills,
      experienceYears,
      description: description.trim(),
      state: stateName,
      lga,
      city: city.trim(),
      neighbourhood: neighbourhood.trim(),
      street: street.trim(),
      portfolioImages: [],
    });
    return true;
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phoneNumber.trim().length < 7) {
      setError('Please enter a valid Nigerian phone number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (accountType === 'artisan') {
      if (occupation.trim().length < 2) {
        setError('Please enter your primary occupation or trade.');
        return;
      }
      if (!categoryId) {
        setError('Please select your service category.');
        return;
      }
      if (description.trim().length < 20) {
        setError('Please write a short professional description of at least 20 characters.');
        return;
      }
      if (!lga || !city.trim() || !neighbourhood.trim()) {
        setError('Please complete your Rivers State LGA, city, and neighbourhood.');
        return;
      }
    }

    setBusy(true);
    try {
      const outcome = await registerWithEmail({
        fullName,
        email,
        phoneNumber,
        password,
        role: accountType,
      });

      const prefill =
        accountType === 'artisan'
          ? buildPrefill(outcome.profile.fullName, outcome.profile.phoneNumber)
          : null;

      setConfirmation({
        role: outcome.profile.role,
        email: outcome.profile.email || email.trim(),
        verificationSent: outcome.verificationSent,
        verificationError: outcome.verificationError,
        prefill,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration failed. Please check your details and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResendFromConfirmation = async () => {
    setResendBusy(true);
    setResendFeedback(null);
    try {
      const res = await resendVerificationEmail();
      if (res.sent) {
        setConfirmation((prev) =>
          prev ? { ...prev, verificationSent: true, verificationError: undefined } : prev
        );
        setResendFeedback({
          text: 'Verification email sent. Please check your inbox and spam folder.',
          isError: false,
        });
      } else {
        setResendFeedback({
          text: res.error || 'Unable to resend verification email right now.',
          isError: true,
        });
      }
    } finally {
      setResendBusy(false);
    }
  };

  const handleRefreshFromConfirmation = async () => {
    setRefreshBusy(true);
    setResendFeedback(null);
    try {
      const verified = await refreshAuthAndProfile();
      if (verified) {
        setResendFeedback({
          text: 'Your email address is now verified. You can proceed to your dashboard.',
          isError: false,
        });
      } else {
        setResendFeedback({
          text: 'Email is not verified yet. Please click the verification link in your email first.',
          isError: true,
        });
      }
    } catch {
      setResendFeedback({
        text: 'Unable to refresh verification status right now. Please try again.',
        isError: true,
      });
    } finally {
      setRefreshBusy(false);
    }
  };

  const handleGoogleRegister = async () => {
    setBusy(true);
    setError('');
    try {
      const profile = await loginWithGoogle(accountType);
      if (accountType === 'artisan' && profile) {
        const submittedNow = await maybeSubmitArtisanDetails({
          uid: profile.uid,
          email: profile.email,
          fallbackName: profile.fullName,
          fallbackPhone: profile.phoneNumber,
          profileImage: profile.profileImage,
        });
        if (submittedNow) {
          navigate('/artisan/dashboard', { replace: true });
          return;
        }
        navigate('/artisan/profile', {
          replace: true,
          state: { prefill: buildPrefill(profile.fullName, profile.phoneNumber) },
        });
        return;
      }
      const target =
        profile?.role === 'admin'
          ? '/admin/dashboard'
          : profile?.role === 'artisan'
            ? '/artisan/profile'
            : '/customer/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-up failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleContinueSignedInArtisan = async () => {
    if (!firebaseUser || !userProfile) return;
    setBusy(true);
    setError('');
    try {
      const activeProfile =
        userProfile.role === 'customer' ? await upgradeToArtisan() : userProfile;
      const submittedNow = await maybeSubmitArtisanDetails({
        uid: activeProfile.uid,
        email: activeProfile.email || firebaseUser.email || '',
        fallbackName: activeProfile.fullName,
        fallbackPhone: activeProfile.phoneNumber,
        profileImage: activeProfile.profileImage,
      });
      if (submittedNow) {
        navigate('/artisan/dashboard', { replace: true });
        return;
      }
      navigate('/artisan/profile', {
        replace: true,
        state: { prefill: buildPrefill(activeProfile.fullName, activeProfile.phoneNumber) },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to switch account to Skilled Artisan.'
      );
    } finally {
      setBusy(false);
    }
  };

  if (confirmation) {
    const dashboardPath =
      confirmation.role === 'artisan'
        ? '/artisan/dashboard'
        : confirmation.role === 'admin'
          ? '/admin/dashboard'
          : '/customer/dashboard';
    const dashboardButtonLabel =
      confirmation.role === 'artisan'
        ? 'Go to Artisan Dashboard'
        : confirmation.role === 'admin'
          ? 'Go to Admin Dashboard'
          : 'Go to Customer Dashboard';

    return (
      <PublicLayout>
        <SEO title="Registration Confirmation" />
        <div className="max-w-xl mx-auto px-4 py-14">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <h1 className="font-display text-2xl font-bold text-navy-900">Account Created</h1>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                  {confirmation.role === 'artisan'
                    ? 'Your NaijaArtisans account has been created successfully. Please check your email to verify your email address. You can access your artisan dashboard to complete your profile while your application awaits administrator approval.'
                    : 'Your NaijaArtisans account has been created successfully. Please check your email to verify your email address and access your dashboard.'}
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 text-xs">
              <p className="text-slate-600">
                Registered email:{' '}
                <span className="font-semibold text-navy-900">{confirmation.email}</span>
              </p>
              <p className="text-slate-600">
                Verification status:{' '}
                <span
                  className={`font-semibold ${
                    emailVerified ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {emailVerified ? 'Verified' : 'Unverified'}
                </span>
              </p>
            </div>

            {confirmation.verificationSent ? (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg flex items-start gap-2">
                <MailCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Verification email requested for{' '}
                  <span className="font-semibold">{confirmation.email}</span>. Check your inbox and
                  spam/junk folder for the verification link.
                </span>
              </div>
            ) : (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Verification email could not be sent automatically:{' '}
                  {confirmation.verificationError ||
                    'Firebase Authentication declined the email request.'}{' '}
                  Please use Resend Verification Email below.
                </span>
              </div>
            )}

            {resendFeedback && (
              <div
                className={`p-3 rounded-lg text-xs font-medium border ${
                  resendFeedback.isError
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : 'bg-teal-50 border-teal-200 text-teal-900'
                }`}
              >
                {resendFeedback.text}
              </div>
            )}

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  navigate(dashboardPath, {
                    replace: true,
                    state: confirmation.prefill ? { prefill: confirmation.prefill } : undefined,
                  })
                }
                className="flex-1 min-w-[200px] py-2.5 px-4 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors cursor-pointer"
              >
                {dashboardButtonLabel}
              </button>

              {!emailVerified && (
                <button
                  type="button"
                  disabled={resendBusy || resendCooldown > 0}
                  onClick={() => void handleResendFromConfirmation()}
                  className="py-2.5 px-4 text-sm font-semibold border border-slate-300 text-navy-900 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed tabular-nums"
                >
                  {resendBusy
                    ? 'Sending...'
                    : resendCooldown > 0
                      ? `Resend Verification Email (${resendCooldown}s)`
                      : 'Resend Verification Email'}
                </button>
              )}

              {!emailVerified && (
                <button
                  type="button"
                  disabled={refreshBusy}
                  onClick={() => void handleRefreshFromConfirmation()}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-medium border border-amber-300 bg-amber-50 text-amber-900 rounded-lg hover:bg-amber-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshBusy ? 'animate-spin' : ''}`} />
                  {refreshBusy ? 'Checking...' : "I've Verified"}
                </button>
              )}

              <Link
                to="/login"
                className="py-2.5 px-4 text-sm font-medium text-center border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <SEO
        title="Register"
        description="Create a Customer or Artisan account on NaijaArtisans to save favourites, leave reviews, or submit your trade details and skills."
      />

      <div className={`${accountType === 'artisan' ? 'max-w-2xl' : 'max-w-lg'} mx-auto px-4 py-12`}>
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-navy-900">Create Your Account</h1>
          <p className="text-sm text-slate-600 mt-1">
            Select how you want to use NaijaArtisans.
          </p>

          {/* Role Selector */}
          <div className="mt-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account role">
            <button
              type="button"
              onClick={() => setAccountType('customer')}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                accountType === 'customer'
                  ? 'border-navy-900 bg-navy-50 text-navy-900'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <UserCheck className="w-5 h-5 text-teal-600 mb-1.5" />
              <p className="text-sm font-bold">Customer</p>
              <p className="text-xs text-slate-500 mt-0.5">Save favourites &amp; write reviews</p>
            </button>

            <button
              type="button"
              onClick={() => setAccountType('artisan')}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                accountType === 'artisan'
                  ? 'border-navy-900 bg-navy-50 text-navy-900'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Briefcase className="w-5 h-5 text-teal-600 mb-1.5" />
              <p className="text-sm font-bold">Skilled Artisan</p>
              <p className="text-xs text-slate-500 mt-0.5">Input details, skills &amp; get listed</p>
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg space-y-1.5">
              <p>{error}</p>
              {error.toLowerCase().includes('already exists') && (
                <Link to="/login" className="inline-block font-semibold text-navy-900 underline">
                  Sign in to your existing account
                </Link>
              )}
            </div>
          )}

          {firebaseUser && userProfile && (
            <div className="mt-5 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <p className="text-xs text-slate-700">
                Currently signed in as{' '}
                <span className="font-semibold text-navy-900">{firebaseUser.email}</span> (
                {userProfile.role}).
              </p>
              {accountType === 'artisan' && (
                <button
                  type="button"
                  onClick={() => void handleContinueSignedInArtisan()}
                  disabled={busy}
                  className="w-full py-2.5 px-4 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {busy
                    ? 'Saving...'
                    : userProfile.role === 'customer'
                      ? 'Switch Account to Artisan & Continue to Profile'
                      : 'Open / Save Artisan Details & Skills'}
                </button>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full py-2 text-xs font-medium text-slate-600 hover:text-navy-900 cursor-pointer"
              >
                Sign out to create a different account
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGoogleRegister()}
            disabled={busy}
            className="mt-6 w-full py-2.5 px-4 text-sm font-semibold text-navy-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            Continue with Google as {accountType === 'artisan' ? 'Artisan' : 'Customer'}
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-xs text-slate-400">or register with email</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          <form onSubmit={handleEmailRegister} className="space-y-5">
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-navy-900">Account Credentials</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    placeholder="0803 000 0000"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                    Password <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-navy-900 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-confirm" className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-navy-900 cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {accountType === 'artisan' && (
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-navy-900">Artisan Details &amp; Skills</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Provide your trade, skills, and Rivers State coverage area. After verifying your
                    email, you can complete and submit your profile from your dashboard.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-occupation"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Primary Occupation / Trade <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="reg-occupation"
                      type="text"
                      required
                      placeholder="e.g. Residential Electrician"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-category"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Service Category <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="reg-category"
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c.categoryId} value={c.categoryId}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-exp"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Years of Experience <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="reg-exp"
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
                    <label
                      htmlFor="reg-whatsapp"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      WhatsApp Number
                    </label>
                    <input
                      id="reg-whatsapp"
                      type="tel"
                      placeholder="Same as phone if left blank"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-skill-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Additional Skills
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="reg-skill-input"
                      type="text"
                      placeholder="e.g. Solar Inverter Setup, 3-Phase Wiring"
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

                <div>
                  <label
                    htmlFor="reg-desc"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Short Professional Description <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="reg-desc"
                    rows={3}
                    required
                    minLength={20}
                    maxLength={1500}
                    placeholder="Describe your training, tools, typical jobs, and service standards (minimum 20 characters)..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-state"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      State <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="reg-state"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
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
                    <label
                      htmlFor="reg-lga"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Local Government Area (LGA) <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="reg-lga"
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
                    <label
                      htmlFor="reg-city"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      City or Town <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="reg-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      list="reg-city-suggestions"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                    <datalist id="reg-city-suggestions">
                      {selectedLgaObj.cities.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-neighbourhood"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Neighbourhood <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="reg-neighbourhood"
                      type="text"
                      required
                      value={neighbourhood}
                      onChange={(e) => setNeighbourhood(e.target.value)}
                      list="reg-neighbourhood-suggestions"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                    <datalist id="reg-neighbourhood-suggestions">
                      {selectedLgaObj.neighbourhoods.map((n) => (
                        <option key={n} value={n} />
                      ))}
                    </datalist>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="reg-street"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Street or Area Description (Optional)
                    </label>
                    <input
                      id="reg-street"
                      type="text"
                      placeholder="e.g. Off Peter Odili Road, near Market Junction"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {busy
                ? 'Creating Account...'
                : accountType === 'artisan'
                  ? 'Create Artisan Account'
                  : 'Create Customer Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-navy-900 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
