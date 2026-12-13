import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '40px',
        background: 'linear-gradient(135deg, #059669 0%, #0f766e 100%)',
        color: '#ffffff',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ fontSize: '78px', fontWeight: 900, letterSpacing: '-0.06em', lineHeight: 1 }}>
        FF
      </div>
      <div
        style={{
          marginTop: '6px',
          width: '68px',
          height: '8px',
          borderRadius: '999px',
          background: '#a7f3d0',
        }}
      />
    </div>,
    { ...size },
  );
}
