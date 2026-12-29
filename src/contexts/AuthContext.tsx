import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  emailToKey,
  googleProvider,
  handleFirestoreError,
  type AcademicYear,
} from '../lib/firebase';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  studentId: string;
  major: string;
  year: AcademicYear | '';
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isOrganizer: boolean;
  isBootstrappedAdmin: boolean;
  authReady: boolean;
  profileComplete: boolean;
  authError: string;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  saveProfile: (input: {
    name: string;
    studentId: string;
    major: string;
    year: AcademicYear | '';
  }) => Promise<void>;
  clearAuthError: () => void;
  refreshRole: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const isBootstrappedAdmin =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

  const hydrateUserAndRole = useCallback(async (firebaseUser: User) => {
    const emailLower = (firebaseUser.email || '').trim().toLowerCase();
    const adminMatch =
      firebaseUser.emailVerified && emailLower === BOOTSTRAPPED_ADMIN_EMAIL;

    // 1. Check organizer allowlist
    let organizerFlag = adminMatch;
    if (!organizerFlag && firebaseUser.emailVerified && emailLower) {
      const key = emailToKey(emailLower);
      try {
        const orgSnap = await getDoc(doc(db, 'organizers', key));
        organizerFlag = orgSnap.exists();
      } catch (err) {
        console.warn('Organizer lookup failed:', err);
        organizerFlag = false;
      }
    }
    setIsOrganizer(organizerFlag);

    // 2. Load or initialize private profile doc
    const userPath = `users/${firebaseUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (snap.exists()) {
        const data = snap.data();
        setProfile({
          uid: firebaseUser.uid,
          name: String(data.name || firebaseUser.displayName || 'Student'),
          email: String(data.email || emailLower),
          studentId: String(data.studentId || ''),
          major: String(data.major || ''),
          year: (data.year || '') as AcademicYear | '',
        });
      } else if (firebaseUser.emailVerified && emailLower) {
        const initialName = (firebaseUser.displayName || emailLower.split('@')[0])
          .trim()
          .slice(0, 100);
        const safeName = initialName.length >= 2 ? initialName : 'Student Member';
        await setDoc(doc(db, 'users', firebaseUser.uid), {
          uid: firebaseUser.uid,
          name: safeName,
          email: emailLower,
          studentId: '',
          major: '',
          year: '',
          updatedAt: serverTimestamp(),
        });
        setProfile({
          uid: firebaseUser.uid,
          name: safeName,
          email: emailLower,
          studentId: '',
          major: '',
          year: '',
        });
      }
    } catch (error) {
      if (firebaseUser.emailVerified) {
        handleFirestoreError(error, OperationType.GET, userPath);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setIsOrganizer(false);
        setAuthReady(true);
        return;
      }
      try {
        await hydrateUserAndRole(firebaseUser);
      } catch (err) {
        console.error(err);
        setAuthError('Unable to load your CampusPulse profile right now.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [hydrateUserAndRole]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Sign-in was canceled or blocked.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing login.');
      } else if (msg.includes('popup-blocked')) {
        setAuthError('Please allow popups for this site and try signing in again.');
      } else {
        setAuthError('Could not complete Google sign-in. Please try again.');
      }
      throw error;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError('');
    await signOut(auth);
  }, []);

  const saveProfile = useCallback(
    async (input: {
      name: string;
      studentId: string;
      major: string;
      year: AcademicYear | '';
    }) => {
      if (!user) throw new Error('Must be signed in to update profile.');
      const cleanName = input.name.trim().slice(0, 100);
      const cleanStudentId = input.studentId.trim().slice(0, 40);
      const cleanMajor = input.major.trim().slice(0, 80);

      if (cleanName.length < 2) {
        throw new Error('Please enter your full name (at least 2 characters).');
      }

      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          name: cleanName,
          studentId: cleanStudentId,
          major: cleanMajor,
          year: input.year,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                name: cleanName,
                studentId: cleanStudentId,
                major: cleanMajor,
                year: input.year,
              }
            : null
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const refreshRole = useCallback(async () => {
    if (!user) return;
    await hydrateUserAndRole(user);
  }, [user, hydrateUserAndRole]);

  const profileComplete = Boolean(
    profile &&
      profile.name.trim().length >= 2 &&
      profile.studentId.trim().length >= 2 &&
      profile.major.trim().length >= 2 &&
      profile.year
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isOrganizer,
        isBootstrappedAdmin,
        authReady,
        profileComplete,
        authError,
        signInWithGoogle,
        signOutUser,
        saveProfile,
        clearAuthError: () => setAuthError(''),
        refreshRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
