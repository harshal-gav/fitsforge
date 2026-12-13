import { ImageResponse } from 'next/og';
import { BRAND_CONFIG } from '@/lib/config/brand';

export const alt = `${BRAND_CONFIG.name} — Personal Fitness & Nutrition Platform`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #f8fafc 0%, #ecfdf5 55%, #d1fae5 100%)',
        padding: '64px',
        fontFamily: 'system-ui, sans-serif',
        color: '#0f172a',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: '#059669',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '26px',
            fontWeight: 800,
          }}
        >
          {BRAND_CONFIG.shortName}
        </div>
        <span style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>
          {BRAND_CONFIG.name}
        </span>
        <span
          style={{
            marginLeft: 'auto',
            background: '#059669',
            color: '#ffffff',
            padding: '8px 20px',
            borderRadius: '999px',
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          US · UK · Europe · India
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '940px' }}>
        <div
          style={{
            fontSize: '62px',
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
          }}
        >
          Train Smarter. Track Indian, UK, EU &amp; US Nutrition.
        </div>
        <div style={{ fontSize: '26px', color: '#475569', lineHeight: 1.4 }}>
          Personalized workout splits, 327+ foods, 162 exercises, 7-day meal plans &amp; local-first
          privacy. Free or $9.99/mo Pro.
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '2px solid rgba(15,23,42,0.08)',
          paddingTop: '24px',
          fontSize: '20px',
          color: '#334155',
          fontWeight: 600,
        }}
      >
        <span>www.fitsforge.com</span>
        <span>Metric &amp; Imperial · No Data Selling</span>
      </div>
    </div>,
    { ...size },
  );
}
