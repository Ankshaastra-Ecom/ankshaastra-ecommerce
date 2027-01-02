import React from 'react';

/** One tile of the repeating mark. The dark outline keeps the white text readable on pale artwork. */
const TILE = `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="100"><text x="75" y="54" text-anchor="middle" transform="rotate(-30 75 50)" font-family="Georgia, serif" font-size="13" font-weight="bold" letter-spacing="2" fill="white" fill-opacity="0.38" stroke="black" stroke-opacity="0.12" stroke-width="0.6">ANKSHAASTRA</text></svg>`;

/** Repeating diagonal Ankshaastra wordmark. Place inside a positioned parent. */
const WatermarkOverlay: React.FC = () => (
  <div
    aria-hidden="true"
    className="absolute inset-0 pointer-events-none select-none"
    style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(TILE)}")`, backgroundRepeat: 'repeat' }}
  />
);

export default WatermarkOverlay;
