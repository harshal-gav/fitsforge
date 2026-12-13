'use client';

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { getFirebaseAuth, isFirebaseClientConfigured } from '@/lib/firebase/client';
import { getFitnessStorage } from '@/lib/storage';
import { clearClientSessionCookies, setClientSessionCookies } from '@/lib/utils/cookies';
import { useAppStore } from '@/store/useAppStore';

export interface UseAuthResult {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const REFRESH_THROTTLE_MS = 15_000;

export function useAuth(): UseAuthResult {
  const configured = isFirebaseClientConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);
  const hydrateForUser = useAppStore((s) => s.hydrateForUser);
  const refreshFromCloud = useAppStore((s) => s.refreshFromCloud);
  const resetState = useAppStore((s) => s.resetState);
  const lastSyncRef = useRef<number>(0);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await getFitnessStorage().ensureUserDocument({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
          });
        } catch {
          // Continue to hydrate so any Firestore rule/network error surfaces cleanly in store syncError
        }
        await hydrateForUser(firebaseUser.uid);
        lastSyncRef.current = Date.now();
        const { bundle, syncError } = useAppStore.getState();
        if (!syncError) {
          setClientSessionCookies(true, Boolean(bundle.profile?.onboarded));
        }
      } else {
        clearClientSessionCookies();
        resetState();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [hydrateForUser, resetState]);

  useEffect(() => {
    if (!user || typeof document === 'undefined') return;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (now - lastSyncRef.current < REFRESH_THROTTLE_MS) return;
      lastSyncRef.current = now;
      void refreshFromCloud();
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [user, refreshFromCloud]);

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
