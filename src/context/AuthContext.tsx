import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db } from '../lib/firebase';
import { seedDefaultCategories } from '../services/firestoreService';
import type { UserProfile, UserRole } from '../types';

const VERIFICATION_COOLDOWN_SECONDS = 60;

export interface RegistrationOutcome {
  profile: UserProfile;
  verificationSent: boolean;
  verificationError?: string;
}

export interface VerificationSendResult {
  sent: boolean;
  error?: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  emailVerified: boolean;
  isAdmin: boolean;
  profileError: string | null;
  verificationError: string | null;
  resendCooldown: number;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile | null>;
  registerWithEmail: (params: {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: 'customer' | 'artisan';
  }) => Promise<RegistrationOutcome>;
  loginWithGoogle: (intendedRole?: 'customer' | 'artisan') => Promise<UserProfile | null>;
  upgradeToArtisan: () => Promise<UserProfile>;
  requestPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<VerificationSendResult>;
  refreshAuthAndProfile: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function formatFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const message = err instanceof Error ? err.message : String(err || '');
  const combined = `${code} ${message}`.toLowerCase();

  if (combined.includes('auth/email-already-in-use')) {
    return 'An account with this email address already exists. Please sign in or reset your password instead.';
  }
  if (combined.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (combined.includes('auth/weak-password')) {
    return 'Password is too weak. Please enter at least 6 characters.';
  }
  if (combined.includes('auth/operation-not-allowed')) {
    return 'Email/Password authentication is not enabled in Firebase Console (Authentication -> Sign-in method).';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'Too many requests were sent recently. Please wait 60 seconds and try again.';
  }
  if (combined.includes('auth/network-request-failed')) {
    return 'Network error while reaching Firebase Authentication. Check your internet connection and try again.';
  }
  if (combined.includes('auth/user-disabled')) {
    return 'This account has been disabled in Firebase Authentication. Please contact support.';
  }
  if (
    combined.includes('auth/invalid-credential') ||
    combined.includes('auth/wrong-password') ||
    combined.includes('auth/user-not-found')
  ) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (
    combined.includes('auth/unauthorized-continue-uri') ||
    combined.includes('auth/invalid-continue-uri')
  ) {
    return 'This domain is not authorized in Firebase Authentication -> Settings -> Authorized domains.';
  }
  if (combined.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing.';
  }
  if (combined.includes('auth/requires-recent-login')) {
    return 'Please sign out and sign back in before completing this action.';
  }
  if (message) {
    return message.replace(/^Firebase:\s*/i, '').trim();
  }
  return 'Authentication request failed. Please try again.';
}

async function resolveOrCreateUserProfile(
  fbUser: User,
  intendedRole: 'customer' | 'artisan' = 'customer',
  extra?: { fullName?: string; phoneNumber?: string }
): Promise<UserProfile> {
  const userRef = doc(db, 'users', fbUser.uid);
  const existingSnap = await getDoc(userRef);

  const isBootstrapAdmin =
    fbUser.emailVerified &&
    fbUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

  let hasAdminDoc = false;
  if (fbUser.emailVerified) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
      hasAdminDoc = adminSnap.exists();
    } catch {
      hasAdminDoc = false;
    }
  }

  if (existingSnap.exists()) {
    const profile = existingSnap.data() as UserProfile;
    if ((isBootstrapAdmin || hasAdminDoc) && profile.role !== 'admin') {
      return { ...profile, role: 'admin', emailVerified: true };
    }
    if (
      intendedRole === 'artisan' &&
      profile.role === 'customer' &&
      profile.accountStatus === 'active' &&
      fbUser.emailVerified
    ) {
      await updateDoc(userRef, {
        role: 'artisan',
        approvalStatus: profile.approvalStatus || 'pending',
        emailVerified: true,
        updatedAt: serverTimestamp(),
      });
      return {
        ...profile,
        role: 'artisan',
        approvalStatus: profile.approvalStatus || 'pending',
        emailVerified: true,
      };
    }

    if (fbUser.emailVerified && profile.emailVerified !== true) {
      await updateDoc(userRef, {
        emailVerified: true,
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
      return { ...profile, emailVerified: true };
    }

    return {
      ...profile,
      emailVerified: fbUser.emailVerified || Boolean(profile.emailVerified),
    };
  }

  const assignedRole: UserRole = isBootstrapAdmin || hasAdminDoc ? 'admin' : intendedRole;
  const fullName =
    extra?.fullName?.trim() || fbUser.displayName?.trim() || fbUser.email?.split('@')[0] || 'User';

  const newDoc: Record<string, unknown> = {
    uid: fbUser.uid,
    fullName: fullName.slice(0, 120),
    email: (fbUser.email || '').slice(0, 180),
    phoneNumber: (extra?.phoneNumber || fbUser.phoneNumber || '').slice(0, 24),
    role: assignedRole,
    profileImage: fbUser.photoURL || '',
    accountStatus: 'active' as const,
    emailVerified: fbUser.emailVerified,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (assignedRole === 'artisan') {
    newDoc.approvalStatus = 'pending';
  }

  await setDoc(userRef, newDoc);

  if (assignedRole === 'admin') {
    await seedDefaultCategories().catch(() => 0);
  }

  const createdSnap = await getDoc(userRef);
  if (!createdSnap.exists()) {
    throw new Error('User profile document could not be read back after creation.');
  }
  return createdSnap.data() as UserProfile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const cooldownUntilRef = useRef<number>(0);
  const authActionInFlightRef = useRef(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((cooldownUntilRef.current - Date.now()) / 1000));
      setResendCooldown(remaining);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const startCooldown = useCallback(() => {
    cooldownUntilRef.current = Date.now() + VERIFICATION_COOLDOWN_SECONDS * 1000;
    setResendCooldown(VERIFICATION_COOLDOWN_SECONDS);
  }, []);

  const dispatchVerificationEmail = useCallback(
    async (user: User): Promise<VerificationSendResult> => {
      try {
        await sendEmailVerification(user);
        startCooldown();
        setVerificationError(null);
        return { sent: true };
      } catch (err) {
        const message = formatFirebaseAuthError(err);
        console.error('Firebase sendEmailVerification error:', err);
        setVerificationError(message);
        return { sent: false, error: message };
      }
    },
    [startCooldown]
  );

  const loadUserState = useCallback(async (fbUser: User | null): Promise<UserProfile | null> => {
    if (!fbUser) {
      setUserProfile(null);
      setProfileError(null);
      setLoading(false);
      return null;
    }
    try {
      const profile = await resolveOrCreateUserProfile(fbUser, 'customer');
      setUserProfile(profile);
      setProfileError(null);
      if (profile.role === 'admin' && fbUser.emailVerified) {
        void seedDefaultCategories().catch(() => 0);
      }
      return profile;
    } catch (err) {
      console.error('Error loading user profile:', err);
      setUserProfile(null);
      setProfileError(
        err instanceof Error
          ? err.message
          : 'Unable to load or initialize your user profile in Firestore.'
      );
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      if (authActionInFlightRef.current) {
        return;
      }
      void loadUserState(fbUser);
    });
    return () => unsub();
  }, [loadUserState]);

  const loginWithEmail = async (email: string, password: string) => {
    authActionInFlightRef.current = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await cred.user.reload().catch(() => undefined);
      await cred.user.getIdToken(true).catch(() => undefined);
      setFirebaseUser(cred.user);
      const profile = await resolveOrCreateUserProfile(cred.user, 'customer');
      setUserProfile(profile);
      setProfileError(null);
      setLoading(false);
      return profile;
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    } finally {
      authActionInFlightRef.current = false;
    }
  };

  const registerWithEmail = async (params: {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: 'customer' | 'artisan';
  }): Promise<RegistrationOutcome> => {
    authActionInFlightRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        params.email.trim(),
        params.password
      );
      setFirebaseUser(cred.user);

      await updateProfile(cred.user, { displayName: params.fullName.trim() }).catch(
        () => undefined
      );

      let profile: UserProfile;
      try {
        profile = await resolveOrCreateUserProfile(cred.user, params.role, {
          fullName: params.fullName,
          phoneNumber: params.phoneNumber,
        });
      } catch (docErr) {
        const msg =
          docErr instanceof Error ? docErr.message : 'Unable to save user profile document.';
        setProfileError(msg);
        throw new Error(
          `Your login was created, but we could not save your Firestore profile (${msg}). Please try refreshing or signing in again.`
        );
      }

      setUserProfile(profile);
      setProfileError(null);
      setLoading(false);

      const verification = await dispatchVerificationEmail(cred.user);
      return {
        profile,
        verificationSent: verification.sent,
        verificationError: verification.error,
      };
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('Your login was created')) {
        throw err;
      }
      throw new Error(formatFirebaseAuthError(err));
    } finally {
      authActionInFlightRef.current = false;
    }
  };

  const loginWithGoogle = async (intendedRole: 'customer' | 'artisan' = 'customer') => {
    authActionInFlightRef.current = true;
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      setFirebaseUser(cred.user);
      const profile = await resolveOrCreateUserProfile(cred.user, intendedRole);
      setUserProfile(profile);
      setProfileError(null);
      setLoading(false);
      return profile;
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    } finally {
      authActionInFlightRef.current = false;
    }
  };

  const upgradeToArtisan = async () => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Please sign in first to create an artisan profile.');
    }
    await current.reload();
    await current.getIdToken(true);
    if (!current.emailVerified) {
      throw new Error(
        'Please verify your email address first before switching to a Skilled Artisan account.'
      );
    }
    const profile = await resolveOrCreateUserProfile(current, 'artisan');
    setFirebaseUser(current);
    setUserProfile(profile);
    setProfileError(null);
    return profile;
  };

  const requestPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const resendVerificationEmail = async (): Promise<VerificationSendResult> => {
    const current = auth.currentUser;
    if (!current) {
      return { sent: false, error: 'Please sign in first to request a verification email.' };
    }

    await current.reload().catch(() => undefined);
    if (current.emailVerified) {
      await current.getIdToken(true).catch(() => undefined);
      setFirebaseUser(current);
      await loadUserState(current);
      return { sent: false, error: 'Your email address is already verified.' };
    }

    const remaining = Math.max(0, Math.ceil((cooldownUntilRef.current - Date.now()) / 1000));
    if (remaining > 0) {
      setResendCooldown(remaining);
      return {
        sent: false,
        error: `Please wait ${remaining} seconds before requesting another verification email.`,
      };
    }

    return dispatchVerificationEmail(current);
  };

  const refreshAuthAndProfile = async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    await current.reload();
    await current.getIdToken(true);
    setFirebaseUser(current);
    await loadUserState(current);
    return Boolean(current.emailVerified);
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
    setProfileError(null);
    setVerificationError(null);
    cooldownUntilRef.current = 0;
    setResendCooldown(0);
  };

  const role = userProfile?.role ?? null;
  const emailVerified = Boolean(firebaseUser?.emailVerified);
  const isAdmin = role === 'admin' && emailVerified;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userProfile,
        role,
        loading,
        emailVerified,
        isAdmin,
        profileError,
        verificationError,
        resendCooldown,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        upgradeToArtisan,
        requestPasswordReset,
        resendVerificationEmail,
        refreshAuthAndProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
