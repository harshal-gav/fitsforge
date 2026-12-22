import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { ToastContainer } from '@/components/ui/ToastContainer';

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_CONFIG.url),
  title: {
    default: `${BRAND_CONFIG.name} — Simple Workouts, Meal Plans & Tracker ($9.99/mo)`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description: BRAND_CONFIG.description,
  keywords: [
    'fitness app',
    'workout planner',
    '7-day meal plan',
    'Indian food calorie tracker',
    'TDEE calculator',
    'BMR calculator',
    'macro calculator',
    'protein calculator',
    'FitsForge',
  ],
  category: 'Health & Fitness',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icon', type: 'image/png', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-icon', type: 'image/png', sizes: '180x180' }],
    shortcut: ['/icon'],
  },
  openGraph: {
    type: 'website',
    url: BRAND_CONFIG.url,
    siteName: BRAND_CONFIG.name,
    title: `${BRAND_CONFIG.name} — Simple Workouts, Meal Plans & Tracker ($9.99/mo)`,
    description: BRAND_CONFIG.description,
    images: [
      {
        url: `${BRAND_CONFIG.url}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${BRAND_CONFIG.name} — Pro Membership $9.99 USD/mo`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND_CONFIG.name} — Simple Workouts, Meal Plans & Tracker ($9.99/mo)`,
    description: BRAND_CONFIG.description,
    images: [`${BRAND_CONFIG.url}/twitter-image`],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sansFont.variable} ${monoFont.variable}`}
    >
      <body className="min-h-screen bg-surface font-sans text-ink antialiased">
        <ThemeProvider>
          {children}
          <ToastContainer />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
