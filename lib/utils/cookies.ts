export const AUTH_COOKIE_NAME = 'ff_auth';
export const ONBOARDED_COOKIE_NAME = 'ff_onboarded';

const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;

export function setClientSessionCookies(authenticated: boolean, onboarded: boolean): void {
  if (typeof document === 'undefined') {
    return;
  }
  const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
  if (authenticated) {
    document.cookie = `${AUTH_COOKIE_NAME}=1; Path=/; SameSite=Lax; Max-Age=${THIRTY_DAYS_SECONDS}${secureFlag}`;
  } else {
    document.cookie = `${AUTH_COOKIE_NAME}=; Path=/; SameSite=Lax; Max-Age=0${secureFlag}`;
  }

  if (authenticated && onboarded) {
    document.cookie = `${ONBOARDED_COOKIE_NAME}=1; Path=/; SameSite=Lax; Max-Age=${THIRTY_DAYS_SECONDS}${secureFlag}`;
  } else {
    document.cookie = `${ONBOARDED_COOKIE_NAME}=; Path=/; SameSite=Lax; Max-Age=0${secureFlag}`;
  }
}

export function clearClientSessionCookies(): void {
  setClientSessionCookies(false, false);
}
