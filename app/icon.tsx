import { ImageResponse } from 'next/og';

export const size = { width: 48, height: 48 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
        color: '#ffffff',
        fontFamily: 'system-ui, sans-serif',
        fontWeight: 800,
        fontSize: '24px',
        letterSpacing: '-0.05em',
      }}
    >
      FF
    </div>,
    { ...size },
  );
}
