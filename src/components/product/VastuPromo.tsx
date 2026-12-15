import React from 'react';
import ResponsiveImage from './ResponsiveImage';

/**
 * Vastu Painting product pages only.
 * Web-optimised copies of the supplied artwork live in src/assets/ (or src/assets/vastu-promo/)
 * (same aspect ratio as the originals; desktop 2560px wide, mobile 1200px wide).
 * Vite bundles them at build time; a missing file just hides that block.
 */
// Works whether the images sit directly in src/assets/ or in src/assets/vastu-promo/.
const found = import.meta.glob(
  ['/src/assets/DESKTOP_0*.webp', '/src/assets/MOBILE_0*.webp', '/src/assets/Vastu_Paintings_*.webp',
   '/src/assets/vastu-promo/*.webp'],
  { eager: true, query: '?url', import: 'default' },
) as Record<string, string>;

const files: Record<string, string> = {};
for (const [path, url] of Object.entries(found)) files[path.split('/').pop()!] = url;

const urlOf = (name: string): string | undefined => files[name];

// Intrinsic pixel sizes of the bundled files (used to reserve space and avoid layout shift).
const SIZE = {
  header: { desktop: { width: 2560, height: 988 }, mobile: { width: 1200, height: 1454 } },
  d: { width: 2560, height: 1050 },
  m: { width: 1200, height: 920 },
} as const;

export const VastuHeaderBanner: React.FC = () => {
  const desktop = urlOf('Vastu_Paintings_Header.webp');
  const mobile = urlOf('Vastu_Paintings_Mobile_Header.webp');
  if (!desktop || !mobile) return null;
  return (
    <div className="w-full overflow-hidden">
      <ResponsiveImage
        desktopSrc={desktop}
        mobileSrc={mobile}
        desktopSize={SIZE.header.desktop}
        mobileSize={SIZE.header.mobile}
        alt="Your office energy could be blocking it. Ankshaastra Sacred Vastu Paintings align your office and business for cashflow, growth and profits."
        priority
      />
    </div>
  );
};

const SECTIONS = [
  { n: '01', alt: 'Where Art Meets Vastu: thoughtfully curated Vastu paintings to bring balance, harmony and positive energy into your office and home.' },
  { n: '02', alt: 'Why Vastu-inspired art? It works with the five elements: Earth for stability, Water for flow and abundance, Fire for energy and transformation, Air for movement and freshness, Space for expansion and harmony.' },
  { n: '03', alt: 'Premium quality Vastu paintings: museum-grade 12-colour giclée print, 380 GSM premium canvas, artfully curated designs, gallery wrap finish, protective varnish coating and safe, secure packaging.' },
  { n: '04', alt: 'How our Vastu paintings are made: printed within 24 hours on a 12-colour giclée printer, rested 24 to 48 hours to dry, polished for durability, then packed and shipped to your door.' },
  { n: '05', alt: 'Explore our Vastu paintings: a curated collection designed to bring harmony, growth, profits, cashflows, labour stability and positivity to your office and home.' },
  { n: '06', alt: 'Why trust Ankshaastra: 100% authentic products, world-class Vastu art, trusted by 10 lakh plus customers and over 10 years of trust.' },
] as const;

export const VastuBottomSections: React.FC = () => {
  const items = SECTIONS.map((s) => ({
    ...s,
    desktop: urlOf(`DESKTOP_${s.n}.webp`),
    mobile: urlOf(`MOBILE_${s.n}.webp`),
  })).filter((s) => s.desktop && s.mobile);
  if (items.length === 0) return null;
  return (
    <section aria-label="About Ankshaastra Vastu Paintings" className="w-full overflow-hidden">
      {items.map((s) => (
        <ResponsiveImage
          key={s.n}
          desktopSrc={s.desktop!}
          mobileSrc={s.mobile!}
          desktopSize={SIZE.d}
          mobileSize={SIZE.m}
          alt={s.alt}
        />
      ))}
    </section>
  );
};
