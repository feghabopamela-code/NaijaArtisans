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

interface AuthContextValue {
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  emailVerified: boolean;
  isAdmin: boolean;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile | null>;
  registerWithEmail: (params: {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: 'customer' | 'artisan';
  }) => Promise<UserProfile>;
  loginWithGoogle: (intendedRole?: 'customer' | 'artisan') => Promise<UserProfile | null>;
  upgradeToArtisan: () => Promise<UserProfile>;
  requestPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthAndProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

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
      return { ...profile, role: 'admin' };
    }
    if (
      intendedRole === 'artisan' &&
      profile.role === 'customer' &&
      profile.accountStatus === 'active' &&
      fbUser.emailVerified
    ) {
      await updateDoc(userRef, {
        role: 'artisan',
        updatedAt: serverTimestamp(),
      });
      return { ...profile, role: 'artisan' };
    }
    return profile;
  }

  const assignedRole: UserRole = isBootstrapAdmin || hasAdminDoc ? 'admin' : intendedRole;
  const fullName =
    extra?.fullName?.trim() || fbUser.displayName?.trim() || fbUser.email?.split('@')[0] || 'User';

  const newDoc = {
    uid: fbUser.uid,
    fullName: fullName.slice(0, 120),
    email: (fbUser.email || '').slice(0, 180),
    phoneNumber: (extra?.phoneNumber || fbUser.phoneNumber || '').slice(0, 24),
    role: assignedRole,
    profileImage: fbUser.photoURL || '',
    accountStatus: 'active' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, newDoc);

  if (assignedRole === 'admin') {
    await seedDefaultCategories().catch(() => 0);
  }

  const createdSnap = await getDoc(userRef);
  return createdSnap.data() as UserProfile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const authActionInFlightRef = useRef(false);

  const loadUserState = useCallback(async (fbUser: User | null) => {
    if (!fbUser) {
      setUserProfile(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await resolveOrCreateUserProfile(fbUser, 'customer');
      setUserProfile(profile);
      if (profile.role === 'admin' && fbUser.emailVerified) {
        void seedDefaultCategories().catch(() => 0);
      }
    } catch (err) {
      console.error('Error loading user profile:', err);
      setUserProfile(null);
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
      setFirebaseUser(cred.user);
      const profile = await resolveOrCreateUserProfile(cred.user, 'customer');
      setUserProfile(profile);
      setLoading(false);
      return profile;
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
  }) => {
    authActionInFlightRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        params.email.trim(),
        params.password
      );
      setFirebaseUser(cred.user);
      await updateProfile(cred.user, { displayName: params.fullName.trim() });
      await sendEmailVerification(cred.user).catch(() => undefined);

      const profile = await resolveOrCreateUserProfile(cred.user, params.role, {
        fullName: params.fullName,
        phoneNumber: params.phoneNumber,
      });
      setUserProfile(profile);
      setLoading(false);
      return profile;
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
      setLoading(false);
      return profile;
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
      throw new Error('Please verify your email address first before switching to a Skilled Artisan account.');
    }
    const profile = await resolveOrCreateUserProfile(current, 'artisan');
    setFirebaseUser(current);
    setUserProfile(profile);
    return profile;
  };

  const requestPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const refreshAuthAndProfile = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      setFirebaseUser(auth.currentUser);
      await loadUserState(auth.currentUser);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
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
