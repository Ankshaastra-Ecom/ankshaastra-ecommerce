import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { products } from '@/data/products';

const slides = [
  { category: 'rudraksha', eyebrow: 'Rooted in tradition', title: 'A little ritual.\nA deeper connection.', description: 'Find your Rudraksh. Make space for a meaningful everyday ritual.', action: 'Explore Rudraksh' },
  { category: 'crystals', eyebrow: 'Wear what moves you', title: 'Colour, intention\n& everyday balance.', description: 'Discover crystal bracelets that feel as personal as your journey.', action: 'Shop Crystal Bracelets' },
  { category: 'vastu-paintings', eyebrow: 'Art for your sacred space', title: 'Bring meaning\ninto your home.', description: 'Explore Vastu paintings, with a size and finish for your space.', action: 'Explore Vastu Paintings' },
].map(slide => ({ ...slide, product: products.find(p => p.category === slide.category && p.inStock && !p.comingSoon) }));

const HeroSection: React.FC = () => {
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
      <div className="container-custom py-5 md:py-8">
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card" ref={viewport}>
          <div className="flex touch-pan-y">
            {slides.map((slide, index) => (
              <div key={slide.category} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`} aria-hidden={index !== selected} {...(index !== selected ? { inert: '' } : {})} className="min-w-0 flex-[0_0_100%] grid grid-cols-2 items-center">
                <div className="p-4 sm:p-7 md:p-12 lg:p-16">
                  <p className="text-[10px] sm:text-xs uppercase tracking-[0.16em] font-semibold text-primary mb-3">{slide.eyebrow}</p>
                  <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl xl:text-6xl leading-[1.12] text-foreground whitespace-pre-line">{slide.title}</h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-3 md:mt-5 max-w-md leading-relaxed">{slide.description}</p>
                  <Button asChild className="mt-5 md:mt-7 min-h-11 h-auto px-3 sm:px-5 py-3 text-[11px] sm:text-sm whitespace-normal">
                    <Link tabIndex={index === selected ? 0 : -1} to={`/shop/${slide.category}`}>{slide.action}<ArrowRight className="hidden sm:block w-4 h-4" /></Link>
                  </Button>
                </div>
                <div className="relative h-full min-h-[290px] md:min-h-[420px] lg:min-h-[460px] bg-muted overflow-hidden">
                  {slide.product && <img src={slide.product.image} alt={slide.product.name} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-contain p-3 md:p-8" />}
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none select-none text-primary-foreground/20 font-display font-bold tracking-[0.3em] rotate-[-25deg]">Ankshaastra</span>
                  <div className="absolute bottom-3 left-3 right-3 md:bottom-6 md:left-6 md:right-6 rounded-lg bg-card/95 border border-border/60 p-2 md:p-3 text-center">
                    <p className="text-[10px] md:text-sm font-medium text-foreground">{slide.product?.name}</p>
                    {slide.product && <p className="text-[10px] md:text-xs text-primary mt-1">{slide.product.sizeOptions?.length ? 'From ' : ''}₹{slide.product.price.toLocaleString('en-IN')}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between mt-2">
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
