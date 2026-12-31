import React from 'react';
import { Link } from 'react-router-dom';
import { useListedProducts } from '@/hooks/useListedProducts';
import { Skeleton } from '@/components/ui/skeleton';
import desktopBanner from '@/assets/vastu-paintings-header.png.asset.json';
import mobileBanner from '@/assets/vastu-paintings-mobile-header.png.asset.json';

const HeroSection: React.FC = () => {
  const { categories, isLoading } = useListedProducts();
  // The banner sells paintings, so it goes when Shopify lists none.
  if (!isLoading && !categories.some(c => c.id === 'vastu-paintings')) return null;
  return (
    <section aria-label="Featured collections" className="bg-muted/50 border-b border-border/60">
      <div className="container-custom py-3 md:py-6">
        {isLoading ? <Skeleton role="status" aria-label="Loading featured collection" className="aspect-[768/931] w-full rounded-sm md:aspect-[1920/741]" /> : <Link to="/shop/vastu-paintings" aria-label="Shop Vastu Paintings" className="block overflow-hidden rounded-sm border border-border/70 bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <picture>
            <source media="(min-width: 768px)" srcSet={desktopBanner.url} />
            <img src={mobileBanner.url} alt="Your Office Energy could be Blocking It. Sacred Vastu Paintings for your office and business. Shop Now." loading="eager" fetchPriority="high" decoding="async" className="block h-auto w-full" />
          </picture>
        </Link>}
      </div>
    </section>
  );
};

export default HeroSection;
