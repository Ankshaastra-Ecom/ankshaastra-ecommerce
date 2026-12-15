import React from 'react';

interface ResponsiveImageProps {
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  /** Intrinsic pixel sizes of the real files, when known (prevents layout shift). */
  desktopSize?: { width: number; height: number };
  mobileSize?: { width: number; height: number };
  /** Header images are above the fold, so they load eagerly. */
  priority?: boolean;
}

/**
 * Full image at its original aspect ratio: width 100%, height auto, no crop.
 * Desktop art is used from the Tailwind `md` breakpoint (768px) upward.
 */
const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  desktopSrc, mobileSrc, alt, desktopSize, mobileSize, priority = false,
}) => (
  <picture>
    <source media="(min-width: 768px)" srcSet={desktopSrc} width={desktopSize?.width} height={desktopSize?.height} />
    <img
      src={mobileSrc}
      alt={alt}
      width={mobileSize?.width}
      height={mobileSize?.height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      style={{ display: 'block', width: '100%', height: 'auto', maxWidth: '100%' }}
    />
  </picture>
);

export default ResponsiveImage;
