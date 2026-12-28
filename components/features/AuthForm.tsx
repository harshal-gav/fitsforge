'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { ArrowRight, Crown, Dumbbell, LogOut, Mail } from 'lucide-react';
import {
  createGoogleAuthProvider,
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from '@/lib/firebase/client';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { trackEvent } from '@/lib/analytics/ga';
import { getFitnessStorage } from '@/lib/storage';
import { clearClientSessionCookies, setClientSessionCookies } from '@/lib/utils/cookies';
import { useAppStore } from '@/store/useAppStore';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { cn } from '@/lib/utils/cn';

export type AuthMode = 'login' | 'signup' | 'forgot';

function mapFirebaseError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In above.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-up is disabled in Firebase Authentication settings.';
    case 'auth/network-request-failed':
      return 'Network error contacting authentication server. Please check your connection.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'permission-denied':
      return 'Firestore permission denied. Ensure the latest firestore.rules are published.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const intentParam = searchParams.get('intent');
  const isProIntent = intentParam === 'pro' || nextParam === '/pricing';
  const { toast } = useToast();
  const hydrateForUser = useAppStore((s) => s.hydrateForUser);
  const resetState = useAppStore((s) => s.resetState);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [existingUser, setExistingUser] = useState<User | null>(null);
  const authInFlightRef = useRef(false);

  const configured = isFirebaseClientConfigured();

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      clearClientSessionCookies();
      return;
    }

    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (authInFlightRef.current) return;
      if (firebaseUser) {
        setExistingUser(firebaseUser);
      } else {
        setExistingUser(null);
        clearClientSessionCookies();
      }
    });
    return () => unsub();
  }, []);

  const buildAuthHref = (basePath: string) => {
    const params = new URLSearchParams();
    if (nextParam && nextParam.startsWith('/')) {
      params.set('next', nextParam);
    }
    if (intentParam) {
      params.set('intent', intentParam);
    }
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const finishAuthRedirect = async (authUser: {
    uid: string;
    email: string | null;
    displayName: string | null;
  }) => {
    await getFitnessStorage().ensureUserDocument({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
    });
    await hydrateForUser(authUser.uid, true);
    const { bundle, syncError } = useAppStore.getState();
    if (syncError) {
      throw new Error(syncError);
    }
    const onboarded = Boolean(bundle.profile?.onboarded);
    setClientSessionCookies(true, onboarded);
    if (nextParam && nextParam.startsWith('/')) {
      const targetUrl =
        isProIntent && nextParam === '/pricing' ? '/pricing?ready=1' : nextParam;
      window.location.assign(targetUrl);
      return;
    }
    window.location.assign('/dashboard');
  };

  const handleSignOutExisting = async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await firebaseSignOut(auth);
    }
    clearClientSessionCookies();
    resetState();
    setExistingUser(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg('Firebase is not configured. Check your NEXT_PUBLIC_FIREBASE_* env variables.');
      return;
    }

    setSubmitting(true);
    authInFlightRef.current = true;
    try {
      if (mode === 'forgot') {
        await sendPasswordResetEmail(auth, email.trim());
        setResetSent(true);
        toast({ title: 'Reset link sent', description: 'Check your inbox.', variant: 'success' });
        return;
      }

      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim() });
          await cred.user.getIdToken(true);
        }
        toast({ title: `Welcome to ${BRAND_CONFIG.name}!`, variant: 'success' });
        void trackEvent('sign_up', { method: 'password' });
        await finishAuthRedirect({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: displayName.trim() || cred.user.displayName,
        });
        return;
      }

      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      toast({ title: 'Signed in successfully', variant: 'success' });
      void trackEvent('login', { method: 'password' });
      await finishAuthRedirect({
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName,
      });
    } catch (err) {
      authInFlightRef.current = false;
      setErrorMsg(mapFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg('Firebase is not configured. Check your NEXT_PUBLIC_FIREBASE_* env variables.');
      return;
    }
    setGoogleLoading(true);
    authInFlightRef.current = true;
    try {
      const cred = await signInWithPopup(auth, createGoogleAuthProvider());
      toast({ title: 'Signed in with Google', variant: 'success' });
      void trackEvent(mode === 'signup' ? 'sign_up' : 'login', { method: 'google' });
      await finishAuthRedirect({
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName,
      });
    } catch (err) {
      authInFlightRef.current = false;
      setErrorMsg(mapFirebaseError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-600 text-white shadow-soft dark:bg-accent-500 dark:text-slate-950">
          <Dumbbell className="h-5 w-5" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-ink">{BRAND_CONFIG.name}</span>
      </Link>

      <Card className="w-full max-w-md" padding="lg">
        {/* Clear Sign Up / Sign In Switcher */}
        {mode !== 'forgot' && (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-muted/60 p-1">
            <Link
              href={buildAuthHref('/signup')}
              className={cn(
                'flex h-9 items-center justify-center rounded-lg text-sm font-bold transition',
                mode === 'signup'
                  ? 'bg-surface-card text-ink shadow-soft'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              Sign Up
            </Link>
            <Link
              href={buildAuthHref('/login')}
              className={cn(
                'flex h-9 items-center justify-center rounded-lg text-sm font-bold transition',
                mode === 'login'
                  ? 'bg-surface-card text-ink shadow-soft'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              Sign In
            </Link>
          </div>
        )}

        {existingUser && mode !== 'forgot' && (
          <div className="mb-4 rounded-xl border border-accent-500/35 bg-accent-500/10 p-3.5 text-xs">
            <p className="font-bold text-ink">
              You&apos;re already signed in as {existingUser.email ?? 'Member'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  void finishAuthRedirect({
                    uid: existingUser.uid,
                    email: existingUser.email,
                    displayName: existingUser.displayName,
                  })
                }
              >
                Continue to {isProIntent ? 'Pro Checkout' : 'App'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleSignOutExisting}>
                <LogOut className="h-3.5 w-3.5" />
                Sign out &amp; switch account
              </Button>
            </div>
          </div>
        )}

        {isProIntent && mode !== 'forgot' && (
          <div className="mb-4 rounded-xl border border-accent-500/35 bg-accent-500/10 p-3 text-xs">
            <p className="flex items-center gap-1.5 font-bold text-accent-700 dark:text-accent-300">
              <Crown className="h-3.5 w-3.5" />
              <span>
                Step 1 of 2 · Unlock FitsForge Pro ({BRAND_CONFIG.pricing.pro.label}/mo
                <LocalCurrencyPrice />)
              </span>
            </p>
            <p className="mt-1 text-ink-muted">
              {mode === 'signup'
                ? 'Create your account below — next you will complete secure checkout and unlock everything immediately.'
                : 'Sign in below to continue straight to Pro checkout.'}
            </p>
          </div>
        )}

        <h1 className="text-2xl font-bold text-ink">
          {mode === 'login' && 'Welcome back'}
          {mode === 'signup' && `Create your ${BRAND_CONFIG.name} account`}
          {mode === 'forgot' && 'Reset your password'}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          {mode === 'login' && 'Sign in to access your workouts, nutrition diary, and progress.'}
          {mode === 'signup' && (
            <>
              Start free with calculators &amp; food lookup, or upgrade to Pro ($9.99/mo
              <LocalCurrencyPrice />) anytime.
            </>
          )}
          {mode === 'forgot' && 'Enter your account email and we will send a reset link.'}
        </p>

        {!configured && (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
            Firebase client env vars are not configured yet. Add them in{' '}
            <code className="font-mono">.env.local</code> to test live authentication.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            {errorMsg}
          </div>
        )}

        {resetSent && mode === 'forgot' && (
          <div className="mt-4 rounded-xl border border-accent-500/40 bg-accent-500/10 p-3 text-xs font-medium text-accent-800 dark:text-accent-200">
            Password reset email sent to <strong>{email}</strong>. Check your inbox and return to
            log in.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <Input
              label="Full name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your full name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          )}

          <Input
            label="Email address"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {mode !== 'forgot' && (
            <Input
              label="Password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <Link
                href={buildAuthHref('/forgot-password')}
                className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                Forgot password?
              </Link>
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" loading={submitting}>
            <Mail className="h-4 w-4" />
            {mode === 'login' && (isProIntent ? 'Sign in & Continue' : 'Sign in')}
            {mode === 'signup' &&
              (isProIntent ? 'Create Account & Continue' : 'Sign up free')}
            {mode === 'forgot' && 'Send reset email'}
          </Button>
        </form>

        {mode !== 'forgot' && (
          <>
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium text-ink-muted">or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="lg"
              loading={googleLoading}
              onClick={handleGoogleSignIn}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
            </Button>
          </>
        )}

        <p className="mt-6 text-center text-sm text-ink-muted">
          {mode === 'login' && (
            <>
              New to {BRAND_CONFIG.name}?{' '}
              <Link
                href={buildAuthHref('/signup')}
                className="font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                Sign up free
              </Link>
            </>
          )}
          {mode === 'signup' && (
            <>
              Already have an account?{' '}
              <Link
                href={buildAuthHref('/login')}
                className="font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                Log in
              </Link>
            </>
          )}
          {mode === 'forgot' && (
            <Link
              href={buildAuthHref('/login')}
              className="font-semibold text-accent-600 hover:underline dark:text-accent-400"
            >
              Back to login
            </Link>
          )}
        </p>
      </Card>

      <p className="mt-6 max-w-md text-center text-xs text-ink-muted">{BRAND_CONFIG.disclaimer}</p>
    </div>
  );
}
