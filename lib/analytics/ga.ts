'use client';

import type { Analytics } from 'firebase/analytics';

export type AnalyticsConsentChoice = 'granted' | 'denied';

export const CONSENT_STORAGE_KEY = 'fitsforge_analytics_consent';
const AI_REFERRAL_STORAGE_KEY = 'fitsforge_ai_referrer';
const AI_REFERRAL_LOGGED_KEY = 'fitsforge_ai_referrer_logged';
const CONSENT_EVENT_NAME = 'fitsforge-consent-change';
const OPEN_CONSENT_EVENT_NAME = 'fitsforge-open-consent';

const AI_REFERRER_DOMAINS = [
  'chatgpt.com',
  'chat.openai.com',
  'perplexity.ai',
  'gemini.google.com',
  'claude.ai',
  'copilot.microsoft.com',
  'you.com',
  'phind.com',
] as const;

let cachedAnalytics: Analytics | null = null;

function dispatchWindowEvent(name: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(name));
}

export function openConsentPreferences(): void {
  dispatchWindowEvent(OPEN_CONSENT_EVENT_NAME);
}

export const OPEN_CONSENT_EVENT = OPEN_CONSENT_EVENT_NAME;
export const CONSENT_CHANGE_EVENT = CONSENT_EVENT_NAME;

export function readConsentChoice(): AnalyticsConsentChoice | null {
  if (typeof window === 'undefined') return null;
  const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  return val === 'granted' || val === 'denied' ? val : null;
}

export function detectAiReferrer(): string | null {
  if (typeof window === 'undefined') return null;
  const existing = window.sessionStorage.getItem(AI_REFERRAL_STORAGE_KEY);
  if (existing) return existing;

  const ref = document.referrer;
  if (!ref) return null;

  try {
    const hostname = new URL(ref).hostname.toLowerCase();
    const matched = AI_REFERRER_DOMAINS.find(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );
    if (matched) {
      window.sessionStorage.setItem(AI_REFERRAL_STORAGE_KEY, matched);
      return matched;
    }
  } catch {
    return null;
  }

  return null;
}

async function ensureAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return null;
  if (cachedAnalytics) return cachedAnalytics;

  const measurementId = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID;
  if (!measurementId || measurementId === 'G-XXXXXXXXXX') return null;

  try {
    const { getFirebaseApp } = await import('@/lib/firebase/client');
    const app = getFirebaseApp();
    if (!app) return null;

    const analyticsMod = await import('firebase/analytics');
    if (!(await analyticsMod.isSupported())) return null;

    analyticsMod.setConsent({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted',
    });

    const instance = analyticsMod.getAnalytics(app);
    analyticsMod.setAnalyticsCollectionEnabled(instance, true);
    cachedAnalytics = instance;
    return instance;
  } catch {
    return null;
  }
}

export async function applyAnalyticsConsent(choice: AnalyticsConsentChoice): Promise<void> {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  dispatchWindowEvent(CONSENT_EVENT_NAME);

  if (choice === 'denied') {
    if (cachedAnalytics) {
      try {
        const analyticsMod = await import('firebase/analytics');
        analyticsMod.setConsent({
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        });
        analyticsMod.setAnalyticsCollectionEnabled(cachedAnalytics, false);
      } catch {
        // Ignore opt-out errors
      }
    }
    return;
  }

  const instance = await ensureAnalytics();
  if (!instance) return;

  const aiSource = detectAiReferrer();
  if (aiSource && !window.sessionStorage.getItem(AI_REFERRAL_LOGGED_KEY)) {
    window.sessionStorage.setItem(AI_REFERRAL_LOGGED_KEY, '1');
    try {
      const { logEvent } = await import('firebase/analytics');
      logEvent(instance, 'ai_referral_visit', { ai_source: aiSource });
    } catch {
      // Ignore analytics errors
    }
  }
}

export async function syncAnalyticsConsentOnLoad(): Promise<void> {
  detectAiReferrer();
  if (readConsentChoice() === 'granted') {
    await applyAnalyticsConsent('granted');
  }
}

export async function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {},
): Promise<void> {
  if (typeof window === 'undefined' || readConsentChoice() !== 'granted') return;
  const instance = await ensureAnalytics();
  if (!instance) return;

  try {
    const { logEvent } = await import('firebase/analytics');
    const aiSource = detectAiReferrer();
    const payload = aiSource ? { ...params, ai_source: aiSource } : params;
    logEvent(instance, eventName as 'select_content', payload);
  } catch {
    // Ignore blocked analytics errors
  }
}
