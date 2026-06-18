import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/firebase/config';
import { Business } from '@/types';
import {
  createBusiness,
  subscribeBusiness,
} from '@/services/businesses';

interface AuthContextValue {
  user: User | null;
  business: Business | null;
  initializing: boolean;
  businessLoading: boolean;
  configured: boolean;
  signUp: (params: { email: string; password: string; name: string }) => Promise<void>;
  signIn: (params: { email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [businessLoading, setBusinessLoading] = useState(false);

  // Track auth state — timeout so public pages never hang on a spinner.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setInitializing(false);
      return;
    }
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        setInitializing(false);
      }
    };
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      finish();
    });
    const timeout = setTimeout(finish, 4000);
    return () => {
      unsub();
      clearTimeout(timeout);
    };
  }, []);

  // Subscribe to the signed-in user's business profile.
  useEffect(() => {
    if (!user) {
      setBusiness(null);
      return;
    }
    setBusinessLoading(true);
    const unsub = subscribeBusiness(
      user.uid,
      (b) => {
        setBusiness(b);
        setBusinessLoading(false);
      },
      () => {
        setBusiness(null);
        setBusinessLoading(false);
      },
    );
    return unsub;
  }, [user]);

  const signUp = useCallback(
    async ({ email, password, name }: { email: string; password: string; name: string }) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name) await updateProfile(cred.user, { displayName: name.trim() });
      await cred.user.getIdToken(true);
      await createBusiness(cred.user.uid, cred.user.uid);
    },
    [],
  );

  const signIn = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    },
    [],
  );

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      business,
      initializing,
      businessLoading,
      configured: isFirebaseConfigured,
      signUp,
      signIn,
      signOut,
    }),
    [user, business, initializing, businessLoading, signUp, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
