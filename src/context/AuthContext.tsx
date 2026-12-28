import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { getFirebaseAuth, getFirebaseDb, withFirestoreTimeout } from '../services/firebase';
import {
  isSupabaseConfigured,
  getValidSupabaseSession,
  getStoredSupabaseSession,
  supabaseSignIn,
  supabaseSignUp,
  supabaseResetPassword,
  supabaseSignOut,
  supabaseUpsertProfile,
  supabaseHasActivePro,
  SupabaseSession
} from '../services/supabase';
import { StorageService } from '../services/storageService';
import { isAdminEmail } from '../config/adminAccess';
import { trackEvent } from '../services/analytics';
import { ExamId, UserProfile } from '../types';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile;
  profile: UserProfile;
  isAuthenticated: boolean;
  isGuest: boolean;
  authLoading: boolean;
  isAdmin: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (email: string, pass: string, name: string, targetExam: ExamId) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  continueAsGuest: (name?: string, targetExam?: ExamId) => void;
  updateTargetExam: (examId: ExamId) => Promise<void>;
}

const GUEST_STORAGE_KEY = 'typing_wallah_guest_profile';
const LEGACY_LOCAL_USERS_KEY = 'typing_wallah_local_accounts';

const DEFAULT_GUEST_PROFILE: UserProfile = {
  id: 'guest_aspirant',
  name: 'Guest Aspirant',
  email: 'guest@typingwallah.co.in',
  avatarSeed: 'GA',
  targetExam: 'cpct',
  joinedDate: 'Guest Session',
  isLoggedIn: false,
  isPro: false
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      // Purge any legacy plaintext local accounts storage
      localStorage.removeItem(LEGACY_LOCAL_USERS_KEY);
      const savedGuest = localStorage.getItem(GUEST_STORAGE_KEY);
      if (savedGuest) {
        const parsed = JSON.parse(savedGuest);
        // Never trust isLoggedIn or isPro from unverified storage on boot before Firebase Auth resolves
        return { ...parsed, isLoggedIn: false, isPro: false };
      }
    } catch {
      // ignore
    }
    return DEFAULT_GUEST_PROFILE;
  });

  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isGuest, setIsGuest] = useState<boolean>(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  // Helper to generate initials seed
  const generateAvatarSeed = (name: string, email: string) => {
    const src = name.trim() || email.split('@')[0] || 'A';
    return src
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'TW';
  };

  /**
   * Verify admin status strictly via trusted server-side mechanisms:
   * 1. Requires a verified email address (fbUser.emailVerified === true).
   * 2. Checks server-managed /admins/{uid} collection first: if `revoked === true` or `active === false`,
   *    immediately denies admin access even if a cached ID token still holds a custom claim.
   * 3. Force-refreshes Firebase ID token (`getIdTokenResult(true)`, falling back to cached token only if offline)
   *    so custom claim additions or revocations take effect immediately.
   * Client-writable users/{uid}.role is NEVER trusted.
   */
  const verifyTrustedAdminAccess = async (fbUser: User): Promise<boolean> => {
    if (!fbUser || !fbUser.emailVerified) {
      return false;
    }

    let hasActiveAdminDoc = false;
    try {
      const [db, { doc, getDoc }] = await Promise.all([
        getFirebaseDb(),
        import('firebase/firestore/lite')
      ]);
      const adminDocRef = doc(db, 'admins', fbUser.uid);
      const adminSnap = await withFirestoreTimeout(getDoc(adminDocRef), 2500);
      if (adminSnap.exists()) {
        const adminData = adminSnap.data();
        if (adminData?.revoked === true || adminData?.active === false) {
          return false;
        }
        hasActiveAdminDoc = true;
      }
    } catch {
      // No admin document or offline
    }

    // Platform owner account (verified email allowlist in config/adminAccess).
    // A revoked/inactive /admins/{uid} document above still wins over this.
    if (isAdminEmail(fbUser.email, fbUser.emailVerified)) {
      return true;
    }

    try {
      let tokenResult;
      try {
        // Force token refresh to pick up recent custom claim assignments or revocations
        tokenResult = await fbUser.getIdTokenResult(true);
      } catch {
        tokenResult = await fbUser.getIdTokenResult(false);
      }

      if (tokenResult.claims.revoked === true) {
        return false;
      }
      if (tokenResult.claims.admin === true || tokenResult.claims.role === 'admin') {
        return true;
      }
    } catch {
      // Ignore token inspection failure and rely on hasActiveAdminDoc
    }

    return hasActiveAdminDoc;
  };

  // Sync user profile with Firestore users collection (Firestore is loaded lazily only for signed-in users)
  const syncUserProfile = async (fbUser: User) => {
    let targetExam: ExamId = 'cpct';
    let joinedDate = 'Recent';
    let myReferralCode = StorageService.getReferralCode(fbUser.uid);

    // Clear any stale subscription cache if switching accounts, then verify for this UID
    await StorageService.syncSubscriptionWithCloud(fbUser.uid);
    const verifiedIsPro = StorageService.hasVerifiedPaidSubscription(fbUser.uid);
    const verifiedSub = StorageService.getSubscription(fbUser.uid);

    const immediateProfile: UserProfile = {
      id: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Candidate',
      email: fbUser.email || '',
      avatarSeed: generateAvatarSeed(fbUser.displayName || '', fbUser.email || ''),
      photoURL: fbUser.photoURL || undefined,
      targetExam,
      joinedDate,
      isLoggedIn: true,
      isPro: verifiedIsPro,
      proExpiryDate: verifiedSub?.expiryDate || null,
      referralCode: myReferralCode
    };

    // Set state immediately from verified Firebase Auth user (default non-admin until verified)
    setUserProfile(immediateProfile);
    setIsGuest(false);
    setIsAdmin(false);

    try {
      localStorage.setItem('typing_wallah_profile', JSON.stringify(immediateProfile));
    } catch {
      // ignore
    }

    // Verify admin privileges via custom claims or server-only /admins/{uid}
    const trustedAdmin = await verifyTrustedAdminAccess(fbUser);
    setIsAdmin(trustedAdmin);

    try {
      // Register user's unique referral code against their owner UID in /referral_codes/{code}
      myReferralCode = await StorageService.registerUserReferralCode(fbUser.uid);

      const [db, { doc, getDoc, setDoc, serverTimestamp }] = await Promise.all([
        getFirebaseDb(),
        import('firebase/firestore/lite')
      ]);
      const userRef = doc(db, 'users', fbUser.uid);
      const docSnap = await withFirestoreTimeout(getDoc(userRef), 3000);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.targetExam) targetExam = data.targetExam;
        if (data.joinedDate) joinedDate = data.joinedDate;
        const syncedProfile: UserProfile = {
          ...immediateProfile,
          name: data.displayName || immediateProfile.name,
          targetExam,
          joinedDate,
          isPro: StorageService.hasVerifiedPaidSubscription(fbUser.uid),
          proExpiryDate: StorageService.getSubscription(fbUser.uid)?.expiryDate || null,
          referralCode: myReferralCode
        };
        setUserProfile(syncedProfile);
        try {
          localStorage.setItem('typing_wallah_profile', JSON.stringify(syncedProfile));
        } catch {
          // ignore
        }
      } else {
        // Create initial document in users collection without privileged role/isPro fields
        await withFirestoreTimeout(
          setDoc(
            userRef,
            {
              uid: fbUser.uid,
              email: fbUser.email,
              displayName: fbUser.displayName || 'Candidate',
              photoURL: fbUser.photoURL || null,
              targetExam: 'cpct',
              referralCode: myReferralCode,
              createdAt: serverTimestamp(),
              joinedDate: new Date().toLocaleDateString('en-IN', {
                month: 'short',
                year: 'numeric'
              })
            },
            { merge: true }
          ),
          3000
        );
      }
    } catch {
      // Operating in offline / cached mode seamlessly
    }
  };

  // Supabase session -> app profile. Admin = verified owner email
  // (config/adminAccess); Pro comes from the Supabase entitlements table
  // (server-written).
  const syncSupabaseProfile = async (session: SupabaseSession) => {
    const shim = {
      uid: session.user.id,
      email: session.user.email,
      displayName: session.user.displayName,
      photoURL: null,
      emailVerified: session.user.emailVerified,
      getIdToken: async () => session.accessToken,
      getIdTokenResult: async () => ({ claims: {} })
    } as unknown as User;
    const isPro = await supabaseHasActivePro(session);
    const profile: UserProfile = {
      id: session.user.id,
      name: session.user.displayName,
      email: session.user.email,
      avatarSeed: generateAvatarSeed(session.user.displayName, session.user.email),
      targetExam: 'cpct',
      joinedDate: 'Recent',
      isLoggedIn: true,
      isPro,
      proExpiryDate: null
    };
    setCurrentUser(shim);
    setUserProfile(profile);
    setIsGuest(false);
    setIsAdmin(isAdminEmail(session.user.email, session.user.emailVerified));
    try {
      localStorage.setItem('typing_wallah_profile', JSON.stringify(profile));
    } catch {
      // ignore
    }
    supabaseUpsertProfile(session).catch(() => undefined);
  };

  // Lazily attach Firebase Auth listener after initial mount so Firebase SDK never blocks initial LCP
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;

    const initAuthListener = async () => {
      // Supabase first (live switch); Firebase listener is the fallback.
      try {
        const sbSession = await getValidSupabaseSession();
        if (sbSession && active) {
          await syncSupabaseProfile(sbSession);
          setAuthLoading(false);
          return;
        }
      } catch {
        // fall through to Firebase / guest
      }
      try {
        const [authInstance, { onAuthStateChanged }] = await Promise.all([
          getFirebaseAuth(),
          import('firebase/auth')
        ]);
        if (!active) return;

        unsubscribe = onAuthStateChanged(authInstance, async (fbUser) => {
          if (!active) return;
          setAuthLoading(true);
          if (fbUser) {
            setCurrentUser(fbUser);
            await syncUserProfile(fbUser);
          } else {
            StorageService.clearSubscriptionCache();
            setCurrentUser(null);
            setIsAdmin(false);
            setIsGuest(true);
            try {
              const savedGuest = localStorage.getItem(GUEST_STORAGE_KEY);
              if (savedGuest) {
                const parsed: UserProfile = JSON.parse(savedGuest);
                const safeGuest: UserProfile = {
                  ...parsed,
                  isLoggedIn: false,
                  isPro: false,
                  proExpiryDate: null
                };
                setUserProfile(safeGuest);
              } else {
                setUserProfile(DEFAULT_GUEST_PROFILE);
              }
            } catch {
              setUserProfile(DEFAULT_GUEST_PROFILE);
            }
          }
          if (active) {
            setAuthLoading(false);
          }
        });
      } catch {
        if (active) {
          setAuthLoading(false);
        }
      }
    };

    const timer = window.setTimeout(() => {
      void initAuthListener();
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  // Email / Password Login via Firebase Authentication
  const loginWithEmail = async (email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured()) {
      try {
        const session = await supabaseSignIn(cleanEmail, pass);
        await syncSupabaseProfile(session);
        trackEvent('login', { method: 'email' });
        return;
      } catch {
        // Existing Firebase accounts still work: fall through to Firebase.
      }
    }
    const [authInstance, { signInWithEmailAndPassword }] = await Promise.all([
      getFirebaseAuth(),
      import('firebase/auth')
    ]);
    const cred = await signInWithEmailAndPassword(authInstance, cleanEmail, pass);
    await syncUserProfile(cred.user);
    trackEvent('login', { method: 'email' });
  };

  // Email / Password Sign Up via Firebase Authentication
  const signupWithEmail = async (
    email: string,
    pass: string,
    displayName: string,
    targetExam: ExamId
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = displayName.trim() || 'Candidate';
    if (isSupabaseConfigured()) {
      const session = await supabaseSignUp(cleanEmail, pass, cleanName);
      if (!session) {
        throw new Error('Account created. Open the confirmation link sent to your email, then sign in.');
      }
      await syncSupabaseProfile(session);
      trackEvent('sign_up', { method: 'email', exam_type: targetExam });
      return;
    }
    const [authInstance, { createUserWithEmailAndPassword, updateProfile }] = await Promise.all([
      getFirebaseAuth(),
      import('firebase/auth')
    ]);
    const cred = await createUserWithEmailAndPassword(authInstance, cleanEmail, pass);
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
    }
    const myReferralCode = await StorageService.registerUserReferralCode(cred.user.uid);
    try {
      const [db, { doc, setDoc, serverTimestamp }] = await Promise.all([
        getFirebaseDb(),
        import('firebase/firestore/lite')
      ]);
      await withFirestoreTimeout(
        setDoc(
          doc(db, 'users', cred.user.uid),
          {
            uid: cred.user.uid,
            email: cred.user.email,
            displayName: cleanName,
            targetExam,
            referralCode: myReferralCode,
            joinedDate: new Date().toLocaleDateString('en-IN', {
              month: 'short',
              year: 'numeric'
            }),
            createdAt: serverTimestamp()
          },
          { merge: true }
        ),
        2500
      );
    } catch {
      // ignore offline firestore error
    }

    await syncUserProfile(cred.user);
    trackEvent('sign_up', {
      method: 'email',
      exam_type: targetExam
    });
  };

  // Password Reset
  const resetPassword = async (email: string) => {
    if (isSupabaseConfigured()) {
      try {
        await supabaseResetPassword(email);
        return;
      } catch {
        // fall through to Firebase reset
      }
    }
    const [authInstance, { sendPasswordResetEmail }] = await Promise.all([
      getFirebaseAuth(),
      import('firebase/auth')
    ]);
    await sendPasswordResetEmail(authInstance, email.trim());
  };

  // Logout
  const logout = async () => {
    StorageService.clearSubscriptionCache();
    await supabaseSignOut();
    try {
      const [authInstance, { signOut }] = await Promise.all([
        getFirebaseAuth(),
        import('firebase/auth')
      ]);
      await signOut(authInstance);
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // ignore
    }
    setCurrentUser(null);
    setIsAdmin(false);
    setIsGuest(true);
    setUserProfile(DEFAULT_GUEST_PROFILE);
  };

  // Continue as Guest (explicitly unauthenticated)
  const continueAsGuest = (name?: string, targetExam: ExamId = 'cpct') => {
    StorageService.clearSubscriptionCache();
    const guestName = name?.trim() || 'Candidate (Guest)';
    const guest: UserProfile = {
      id: 'guest_' + Date.now(),
      name: guestName,
      email: 'guest@typingwallah.co.in',
      avatarSeed: generateAvatarSeed(guestName, 'guest'),
      targetExam,
      joinedDate: 'Guest Session',
      isLoggedIn: false,
      isPro: false,
      proExpiryDate: null
    };
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guest));
    } catch {
      // ignore
    }
    setUserProfile(guest);
    setIsGuest(true);
  };

  // Update target exam
  const updateTargetExam = async (examId: ExamId) => {
    setUserProfile((prev) => ({ ...prev, targetExam: examId }));
    if (currentUser && getStoredSupabaseSession()?.user.id === currentUser.uid) {
      try {
        localStorage.setItem(
          GUEST_STORAGE_KEY,
          JSON.stringify({ ...userProfile, targetExam: examId })
        );
      } catch {
        // ignore
      }
    } else if (currentUser) {
      try {
        const [db, { doc, setDoc, serverTimestamp }] = await Promise.all([
          getFirebaseDb(),
          import('firebase/firestore/lite')
        ]);
        await withFirestoreTimeout(
          setDoc(
            doc(db, 'users', currentUser.uid),
            { uid: currentUser.uid, targetExam: examId, updatedAt: serverTimestamp() },
            { merge: true }
          ),
          2500
        );
      } catch {
        // ignore
      }
    } else {
      try {
        const currentGuest = { ...userProfile, targetExam: examId };
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(currentGuest));
      } catch {
        // ignore
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        profile: userProfile,
        isAuthenticated: Boolean(currentUser),
        isGuest: !currentUser,
        authLoading,
        isAdmin: Boolean(currentUser && isAdmin),
        loginWithEmail,
        signupWithEmail,
        resetPassword,
        logout,
        continueAsGuest,
        updateTargetExam
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
