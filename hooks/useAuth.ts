'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { getFirebaseAuth, isFirebaseClientConfigured } from '@/lib/firebase/client';
import { clearClientSessionCookies, setClientSessionCookies } from '@/lib/utils/cookies';
import { useAppStore } from '@/store/useAppStore';

export interface UseAuthResult {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

export function useAuth(): UseAuthResult {
  const configured = isFirebaseClientConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);
  const hydrateForUser = useAppStore((s) => s.hydrateForUser);
  const resetState = useAppStore((s) => s.resetState);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await hydrateForUser(firebaseUser.uid);
        const onboarded = Boolean(useAppStore.getState().bundle.profile?.onboarded);
        setClientSessionCookies(true, onboarded);
      } else {
        clearClientSessionCookies();
        resetState();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [hydrateForUser, resetState]);

  const signOut = async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await firebaseSignOut(auth);
    }
    clearClientSessionCookies();
    resetState();
  };

  const getIdToken = async (): Promise<string | null> => {
    const auth = getFirebaseAuth();
    if (!auth?.currentUser) return null;
    return auth.currentUser.getIdToken();
  };

  return {
    user,
    loading,
    configured,
    signOut,
    getIdToken,
  };
}
