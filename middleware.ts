import { NextResponse, type NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME, ONBOARDED_COOKIE_NAME } from '@/lib/utils/cookies';

const PROTECTED_PREFIXES = [
  '/onboarding',
  '/dashboard',
  '/workouts',
  '/nutrition',
  '/progress',
  '/reports',
  '/settings',
];

const AUTH_PAGES = ['/login', '/signup', '/forgot-password'];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api') || pathname.startsWith('/_next')) {
    return NextResponse.next();
  }

  const isAuthenticated = request.cookies.get(AUTH_COOKIE_NAME)?.value === '1';
  const isOnboarded = request.cookies.get(ONBOARDED_COOKIE_NAME)?.value === '1';

  if (matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      const res = NextResponse.redirect(loginUrl);
      res.headers.set('Cache-Control', 'no-store');
      return res;
    }

    const requiresOnboarding = pathname !== '/onboarding';

    if (requiresOnboarding && !isOnboarded) {
      const res = NextResponse.redirect(new URL('/onboarding', request.url));
      res.headers.set('Cache-Control', 'no-store');
      return res;
    }
  }

  if (AUTH_PAGES.includes(pathname) && isAuthenticated) {
    const res = NextResponse.redirect(
      new URL(isOnboarded ? '/dashboard' : '/onboarding', request.url),
    );
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/onboarding/:path*',
    '/dashboard/:path*',
    '/workouts/:path*',
    '/nutrition/:path*',
    '/progress/:path*',
    '/reports/:path*',
    '/settings/:path*',
    '/login',
    '/signup',
    '/forgot-password',
  ],
};
