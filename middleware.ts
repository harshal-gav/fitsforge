import { NextResponse, type NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME, ONBOARDED_COOKIE_NAME } from '@/lib/utils/cookies';

const PROTECTED_PREFIXES = [
  '/onboarding',
  '/dashboard',
  '/workouts',
  '/nutrition',
  '/progress',
  '/exercises',
  '/reports',
  '/assistant',
  '/settings',
  '/checkout',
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
      return NextResponse.redirect(loginUrl);
    }

    const requiresOnboarding = pathname !== '/onboarding' && !pathname.startsWith('/checkout');

    if (requiresOnboarding && !isOnboarded) {
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
  }

  if (AUTH_PAGES.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL(isOnboarded ? '/dashboard' : '/onboarding', request.url));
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
    '/exercises/:path*',
    '/reports/:path*',
    '/assistant/:path*',
    '/settings/:path*',
    '/checkout/:path*',
    '/login',
    '/signup',
    '/forgot-password',
  ],
};
