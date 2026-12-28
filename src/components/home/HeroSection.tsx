import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { products } from '@/data/products';
import { commerceView, useShopifyCatalog } from '@/hooks/useShopifyCommerce';
import desktopBanner from '@/assets/vastu-paintings-header.png.asset.json';
import mobileBanner from '@/assets/vastu-paintings-mobile-header.png.asset.json';

const slides = [
  { category: 'vastu-banner', eyebrow: '', title: '', description: '', action: 'Shop Vastu Paintings' },
  { category: 'rudraksha', eyebrow: 'Rooted in tradition', title: 'A little ritual.\nA deeper connection.', description: 'Find your Rudraksh. Make space for a meaningful everyday ritual.', action: 'Explore Rudraksh' },
  { category: 'crystals', eyebrow: 'Wear what moves you', title: 'Colour, intention\n& everyday balance.', description: 'Discover crystal bracelets that feel as personal as your journey.', action: 'Shop Crystal Bracelets' },
  { category: 'vastu-paintings', eyebrow: 'Art for your sacred space', title: 'Bring meaning\ninto your home.', description: 'Explore Vastu paintings, with a size and finish for your space.', action: 'Explore Vastu Paintings' },
].map(slide => ({ ...slide, product: products.find(p => p.category === slide.category && p.inStock && !p.comingSoon) }));

const HeroSection: React.FC = () => {
  const { data: catalog } = useShopifyCatalog();
  const [viewport, api] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    api.on('select', update);
    api.on('pointerDown', () => setPaused(true));
    return () => { api.off('select', update); };
  }, [api]);

  useEffect(() => {
    if (!api || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => { if (!document.hidden) api.scrollNext(); }, 6500);
    return () => window.clearInterval(timer);
  }, [api, paused]);

  const move = (index: number) => { setPaused(true); api?.scrollTo(index); };

  return (
    <section aria-label="Featured collections" aria-roledescription="carousel" className="bg-muted/50 border-b border-border/60" onMouseEnter={() => setPaused(true)} onFocusCapture={() => setPaused(true)}>
      <div className="container-custom py-3 md:py-6">
        <div className={`overflow-hidden rounded-sm border border-border/70 bg-card ${selected === 0 ? 'aspect-[768/931] md:aspect-[1920/741]' : 'h-[300px] sm:h-[380px] md:h-[440px] lg:h-[480px]'}`} ref={viewport}>
          <div className="flex touch-pan-y h-full">
            {slides.map((slide, index) => {
              const painting = slide.product?.sizeOptions?.length ? commerceView(slide.product, catalog) : undefined;
              return (
              <div key={slide.category} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`} aria-hidden={index !== selected} {...(index !== selected ? { inert: '' } : {})} className="relative min-w-0 flex-[0_0_100%] h-full overflow-hidden bg-secondary">
                {index === 0 ? (
                  <Link to="/shop/vastu-paintings" aria-label="Shop Vastu Paintings" tabIndex={selected === 0 ? 0 : -1} className="block h-full w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary">
                    <picture>
                      <source media="(min-width: 768px)" srcSet={desktopBanner.url} />
                      <img src={mobileBanner.url} alt="Your Office Energy could be Blocking It. Sacred Vastu Paintings for your office and business. Shop Now." loading="eager" fetchPriority="high" decoding="async" className="block h-full w-full object-contain" />
                    </picture>
                  </Link>
                ) : (<>
                {slide.product && <img src={slide.product.image} alt={slide.product.name} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover object-[60%_35%] md:object-center" />}
                <span aria-hidden="true" className="absolute inset-0  flex items-center justify-center pointer-events-none select-none text-primary-foreground/20 font-display font-bold text-xl tracking-[0.3em] rotate-[-25deg]">Ankshaastra</span>
                <div className="hero-slide-overlay absolute inset-0" />
                <div className="relative z-10 h-full flex flex-col justify-end md:justify-center p-5 sm:p-8 md:p-12 lg:p-16 md:max-w-[52%] text-primary-foreground">
                  <p className="text-[10px] sm:text-xs uppercase tracking-[0.18em] font-semibold text-primary-foreground/80 mb-2">Spiritual essentials, thoughtfully chosen</p>
                  <h1 className="font-display text-[26px] sm:text-4xl lg:text-5xl leading-[1.1] whitespace-pre-line">{'Find Your\nInner Balance'}</h1>
                  <p className="text-xs sm:text-base text-primary-foreground/85 mt-2 md:mt-4 max-w-md leading-relaxed">Rudraksha, crystals and sacred essentials for your everyday journey.</p>
                  <div className="mt-4 md:mt-7 flex flex-wrap items-center gap-3">
                    <Button asChild className="min-h-12 h-auto px-7 py-3 text-xs sm:text-sm">
                      <Link tabIndex={index === selected ? 0 : -1} to="/shop">Shop Now<ArrowRight className="w-4 h-4" /></Link>
                    </Button>
                    {slide.product && <span className="text-[11px] sm:text-xs text-primary-foreground/80">{slide.product.name.split(' ').slice(0, 4).join(' ')} · {painting ? painting.product.commerceLoading ? 'Price loading…' : !painting.product.inStock ? 'Unavailable' : `from ₹${painting.product.price.toLocaleString('en-IN')}` : `₹${slide.product.price.toLocaleString('en-IN')}`}</span>}
                  </div>
                </div>
                </>)}
              </div>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between mt-1">
          <p className="text-[10px] sm:text-xs text-muted-foreground">Thoughtfully chosen. Personally meaningful.</p>
          <div className="flex items-center gap-1">
            <button aria-label="Previous collection" className="w-11 h-11 grid place-items-center text-primary rounded-full hover:bg-muted" onClick={() => move(selected - 1)}><ChevronLeft className="w-4 h-4" /></button>
            {slides.map((s, i) => <button key={s.category} aria-label={`Show collection ${i + 1}`} aria-current={i === selected ? 'true' : undefined} className="w-11 h-11 grid place-items-center" onClick={() => move(i)}><span className={`h-1.5 rounded-full transition-all ${i === selected ? 'w-5 bg-primary' : 'w-1.5 bg-primary/25'}`} /></button>)}
            <button aria-label="Next collection" className="w-11 h-11 grid place-items-center text-primary rounded-full hover:bg-muted" onClick={() => move(selected + 1)}><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
