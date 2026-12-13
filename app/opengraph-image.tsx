import { ImageResponse } from 'next/og';
import { BRAND_CONFIG } from '@/lib/config/brand';

export const alt = `${BRAND_CONFIG.name} — Pro Fitness & Global Nutrition ($9.99 USD/mo)`;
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
        background: 'linear-gradient(135deg, #f8fafc 0%, #ecfdf5 50%, #ccfbf1 100%)',
        padding: '60px',
        fontFamily: 'system-ui, sans-serif',
        color: '#0f172a',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontWeight: 900,
          }}
        >
          {BRAND_CONFIG.shortName}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            {BRAND_CONFIG.name}
          </span>
          <span style={{ fontSize: '16px', color: '#475569', fontWeight: 600 }}>
            US · UK · Europe · India
          </span>
        </div>
        <span
          style={{
            marginLeft: 'auto',
            background: '#0f172a',
            color: '#ffffff',
            padding: '10px 24px',
            borderRadius: '999px',
            fontSize: '20px',
            fontWeight: 800,
          }}
        >
          Pro Membership · $9.99 USD/mo
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1020px' }}>
        <div
          style={{
            fontSize: '60px',
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: '-0.03em',
          }}
        >
          Train Smarter. Track Global Macros. Unlock Full Pro Analytics.
        </div>
        <div style={{ fontSize: '25px', color: '#334155', lineHeight: 1.4, fontWeight: 500 }}>
          7-day allergy-safe meal plans, adaptive workout splits, 327+ Indian/UK/EU/US foods,
          progress forecasts &amp; printable reports—synced across your devices.
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '2px solid rgba(15,23,42,0.1)',
          paddingTop: '22px',
          fontSize: '20px',
          color: '#0f172a',
          fontWeight: 700,
        }}
      >
        <span>www.fitsforge.com</span>
        <span style={{ color: '#059669' }}>Free Starter · Pro $9.99 USD/month</span>
      </div>
    </div>,
    { ...size },
  );
}
