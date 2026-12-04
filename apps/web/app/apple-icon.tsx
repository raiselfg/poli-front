import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        background: '#ffffff',
      }}
    >
      <svg width="180" height="180" viewBox="0 0 100 100">
        <rect width="100" height="100" rx="14" fill="#ffffff" />
        <g fill="none" strokeWidth="6" strokeLinejoin="round">
          <path
            stroke="#2a7b76"
            d="M 50 6 L 88.1 28 V 72 L 50 94 L 11.9 72 V 28 Z"
          />
          <path
            stroke="#1f2124"
            strokeLinecap="round"
            d="M 27 68 L 39 33 L 51 68 M 32 56 H 46 M 49 33 L 61 68 L 73 33"
          />
        </g>
      </svg>
    </div>,
    size
  );
}
