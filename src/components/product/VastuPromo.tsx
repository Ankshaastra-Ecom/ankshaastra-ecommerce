import React from 'react';
import { Link } from 'react-router-dom';
import { products } from '@/data/products';
import WatermarkImage from './WatermarkImage';
import { CUSTOM_ORDER_NOTE, DOMESTIC_DELIVERY } from '@/lib/delivery';

const showcase = products.filter(product => product.category === 'vastu-paintings' && !product.comingSoon).slice(0, 2);

export const VastuHeaderBanner: React.FC = () => (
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

export const VastuBottomSections: React.FC = () => (
  <section aria-label="About Ankshaastra Vastu Paintings" className="atelier-theme border-t border-border">
    <div className="container-custom py-12 md:py-20 grid md:grid-cols-2 gap-10 md:gap-16">
      <div>
        <p className="text-[10px] uppercase tracking-[0.25em] text-primary mb-4">Considered in every detail</p>
        <h2 className="font-display text-3xl md:text-4xl font-normal leading-tight">Created for your space.<br /><em className="font-spiritual">Finished for you.</em></h2>
      </div>
      <div className="space-y-6">
        <div className="border-b border-border pb-5"><h3 className="font-display text-xl font-normal mb-2">Your size. Your finish.</h3><p className="text-sm leading-relaxed text-muted-foreground">Choose rolled canvas, gallery wrap or a floating frame to complement your home or workspace.</p></div>
        <div><h3 className="font-display text-xl font-normal mb-2">Made to order, with care.</h3><p className="text-sm leading-relaxed text-muted-foreground">{CUSTOM_ORDER_NOTE} Delivery within India: {DOMESTIC_DELIVERY}. Free shipping across India.</p></div>
      </div>
    </div>
  </section>
);
