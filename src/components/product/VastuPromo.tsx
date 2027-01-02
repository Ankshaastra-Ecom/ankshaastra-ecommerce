import React from 'react';
import { Link } from 'react-router-dom';
import { useListedProducts } from '@/hooks/useListedProducts';
import { Skeleton } from '@/components/ui/skeleton';
import WatermarkImage from './WatermarkImage';
import ResponsiveImage from './ResponsiveImage';

export const VastuHeaderBanner: React.FC = () => {
  const { products, isLoading } = useListedProducts();
  const showcase = products.filter(product => product.category === 'vastu-paintings' && !product.comingSoon).slice(0, 2);
  return (
  <section aria-label="The Vastu painting collection" className="border-b border-border">
    <div className="container-custom py-6 md:py-8">
      <nav aria-label="Collection breadcrumb" className="flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <Link to="/" className="min-h-11 inline-flex items-center hover:text-primary">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop" className="min-h-11 inline-flex items-center hover:text-primary">Collections</Link>
        <span aria-hidden="true">/</span><span>Vastu Paintings</span>
      </nav>
      <div className="grid md:grid-cols-[1.05fr_1fr] items-center gap-8 lg:gap-16 pt-5 pb-8 md:pt-8 md:pb-14">
        <div>
          <p className="text-[10px] md:text-xs uppercase tracking-[0.28em] text-primary mb-5">The Ankshaastra Atelier</p>
          <h1 className="font-display font-normal text-[2.8rem] sm:text-6xl lg:text-7xl leading-[1.08] tracking-tight">Art with intention.<br /><em className="font-spiritual font-normal">A space with soul.</em></h1>
          <div className="h-px w-16 bg-primary/40 my-6 md:my-8" aria-hidden="true" />
          <p className="text-sm md:text-base leading-loose text-muted-foreground max-w-md">Discover our Vastu painting collection — meaningful art for considered interiors, made to order in the size and finish you choose.</p>
          <p className="mt-6 text-[10px] uppercase tracking-[0.18em] text-primary">Made to order <span className="mx-3 text-border">/</span> Your choice of size & frame</p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:gap-5 items-start" aria-label="Artworks from the collection">
          {isLoading && [0, 1].map(i => <Skeleton key={i} className={`aspect-[3/4] rounded-none ${i ? 'mt-10 md:mt-16' : ''}`} />)}
          {showcase.map((product, index) => <div key={product.id} className={index ? 'pt-10 md:pt-16' : ''}>
            <div className="aspect-[3/4] border border-border bg-card p-3 md:p-5 shadow-soft">
              <WatermarkImage src={product.image} alt={product.name} className="h-full w-full object-contain" />
            </div>
            <p className="mt-3 text-[9px] md:text-[10px] uppercase tracking-[0.14em] text-muted-foreground">0{index + 1} — The Vastu Collection</p>
          </div>)}
        </div>
      </div>
    </div>
  </section>
  );
};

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

const SECTIONS = [
  { n: '01', alt: 'Where Art Meets Vastu: thoughtfully curated Vastu paintings to bring balance, harmony and positive energy into your office and home.' },
  { n: '02', alt: 'Why Vastu-inspired art? It works with the five elements: Earth for stability, Water for flow and abundance, Fire for energy and transformation, Air for movement and freshness, Space for expansion and harmony.' },
  { n: '03', alt: 'Premium quality Vastu paintings: museum-grade 12-colour giclée print, 380 GSM premium canvas, artfully curated designs, gallery wrap finish, protective varnish coating and safe, secure packaging.' },
  { n: '04', alt: 'How our Vastu paintings are made: printed within 24 hours on a 12-colour giclée printer, rested 24 to 48 hours to dry, polished for durability, then packed and shipped to your door.' },
  { n: '05', alt: 'Explore our Vastu paintings: a curated collection designed to bring harmony, growth, profits, cashflows, labour stability and positivity to your office and home.' },
  { n: '06', alt: 'Why trust Ankshaastra: 100% authentic products, world-class Vastu art, trusted by 10 lakh plus customers and over 10 years of trust.' },
] as const;

export const VastuBottomSections: React.FC = () => {
  const { categories, isLoading } = useListedProducts();
  if (!isLoading && !categories.some(c => c.id === 'vastu-paintings')) return null;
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

/** A single original infographic for the alternating homepage layout. */
export const VastuInfoBanner: React.FC<{ number: '01' | '02' | '03' | '05' }> = ({ number }) => {
  const { categories, isLoading } = useListedProducts();
  if (!isLoading && !categories.some(c => c.id === 'vastu-paintings')) return null;
  const section = SECTIONS.find(s => s.n === number)!;
  const desktop = urlOf(`DESKTOP_${number}.webp`);
  const mobile = urlOf(`MOBILE_${number}.webp`);
  if (!desktop || !mobile) return null;
  return <section aria-label={`Vastu banner ${Number(number)}`} className="w-full overflow-hidden">
    {isLoading ? <Skeleton aria-label="Loading Vastu banner" className="aspect-[1200/920] md:aspect-[2560/1050] rounded-none" /> :
      <ResponsiveImage desktopSrc={desktop} mobileSrc={mobile} desktopSize={SIZE.d} mobileSize={SIZE.m} alt={section.alt} />}
  </section>;
};
