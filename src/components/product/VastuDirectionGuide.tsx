import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Flower2 } from 'lucide-react';
import type { Product } from '@/data/products';
import { useListedProducts } from '@/hooks/useListedProducts';
import { Skeleton } from '@/components/ui/skeleton';
import { paintingDirections, paintingsForDirection } from '@/lib/painting-directions';
import { productPath } from '@/lib/painting-default-variant';
import { useCommerceProduct } from '@/hooks/useShopifyCommerce';
import WatermarkImage from './WatermarkImage';

function ArtworkPreview({ artwork }: { artwork: Product }) {
  const { product, variant } = useCommerceProduct(artwork);
  return (
    <>
      <Link to={productPath(product.id, variant)} aria-label={`Explore ${product.name}`} className="block aspect-square overflow-hidden border border-gold/40 bg-muted">
        <WatermarkImage src={product.image} alt={product.name} className="h-full w-full object-cover" />
      </Link>
      <h3 className="mt-4 font-display text-xl font-normal leading-snug sm:text-2xl">{product.name}</h3>
      <Link to={productPath(product.id, variant)} className="mt-2 inline-flex min-h-11 items-center gap-3 text-sm font-medium text-primary">
        Explore artwork <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </>
  );
}

export default function VastuDirectionGuide() {
  const { products, isLoading } = useListedProducts();
  const paintings = products.filter(p => p.category === 'vastu-paintings' && !p.comingSoon);
  const [params, setParams] = useSearchParams();
  const requested = params.get('direction');
  const direction = paintingDirections.some(d => d.id === requested) ? requested! : 'all';
  const [chosenId, setChosenId] = useState<string | null>(null);
  const matches = paintingsForDirection(paintings, direction);
  const selected = matches.find(p => p.id === chosenId) || matches[0];
  const selectDirection = (value: string) => {
    setChosenId(null);
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value === 'all') next.delete('direction'); else next.set('direction', value);
      return next;
    }, { preventScrollReset: true });
  };

  if (!isLoading && !paintings.length) return null;

  return (
    <section aria-labelledby="vastu-direction-title" className="border-y border-gold/40 bg-background">
      <div className="container-custom py-10 sm:py-14">
        <div className="mb-8 text-center">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-primary">The art of placement</p>
          <h2 id="vastu-direction-title" className="font-display text-3xl font-normal sm:text-4xl lg:text-5xl">Art by Vastu Direction</h2>
          <p className="mt-3 text-sm text-muted-foreground">Select a direction to discover artwork for your space.</p>
        </div>
        <div className="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-2 md:gap-14">
          <div className="min-w-0">
            <div role="group" aria-label="Choose a Vastu direction" className="vastu-compass mx-auto">
              <svg viewBox="0 0 400 400" aria-hidden="true" className="absolute inset-0 h-full w-full text-gold-dark">
                <circle cx="200" cy="200" r="194" fill="none" stroke="currentColor" strokeWidth="1" />
                <circle cx="200" cy="200" r="183" fill="none" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="200" cy="200" r="106" fill="none" stroke="currentColor" strokeWidth="0.75" />
                {paintingDirections.map((d, i) => (
                  <g key={d.id} transform={`rotate(${i * 45} 200 200)`}>
                    <path d={i % 2 === 0 ? 'M200 67 L218 200 L200 221 L182 200 Z' : 'M200 100 L210 200 L200 211 L190 200 Z'} fill="currentColor" opacity={i % 2 === 0 ? '0.75' : '0.35'} />
                    <path d="M200 67 L200 221 L182 200 Z" fill="currentColor" opacity="0.25" />
                  </g>
                ))}
              </svg>
              {paintingDirections.map((d, i) => {
                const angle = (i * 45 - 90) * Math.PI / 180;
                return <button key={d.id} type="button" aria-label={d.id} aria-pressed={direction === d.id}
                  onClick={() => selectDirection(d.id)}
                  style={{ left: `${50 + 37 * Math.cos(angle)}%`, top: `${50 + 37 * Math.sin(angle)}%` }}
                  className="vastu-compass-point absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/70 bg-background font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                  {d.short}
                </button>;
              })}
              <button type="button" aria-label="All directions" aria-pressed={direction === 'all'} onClick={() => selectDirection('all')}
                className="absolute left-1/2 top-1/2 flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-full border border-gold bg-background text-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-pressed:border-primary">
                <Flower2 className="h-5 w-5" aria-hidden="true" />
                <span className="font-display text-sm leading-tight sm:text-base">Brahma<br />Sthan</span>
                <span className="text-[8px] uppercase tracking-widest">All art</span>
              </button>
            </div>
            <p className="mx-auto mt-5 max-w-xs text-center text-xs leading-relaxed text-muted-foreground">A guide to the collection’s listed placements, not a personalised Vastu assessment.</p>
          </div>
          <div className="min-w-0" aria-live="polite" aria-atomic="true">
            <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-primary">{direction === 'all' ? 'Explore the collection' : 'Selected direction'}</p>
            <h3 className="mb-4 font-display text-3xl font-normal">{direction === 'all' ? 'All directions' : direction}</h3>
            {isLoading ? <div role="status" aria-label="Loading artwork" className="space-y-4"><Skeleton className="aspect-square w-full rounded-none" /><Skeleton className="h-7 w-3/4" /><Skeleton className="h-16 w-full" /></div> : selected ? <>
              <ArtworkPreview artwork={selected} />
              <div role="group" aria-label="Choose a painting" className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {matches.map(p => <button key={p.id} type="button" aria-label={`Preview ${p.name}`} aria-pressed={selected.id === p.id} onClick={() => setChosenId(p.id)}
                  className="h-16 w-16 shrink-0 overflow-hidden border-2 border-transparent bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-pressed:border-primary">
                  <WatermarkImage src={p.image} alt="" className="h-full w-full object-cover" />
                </button>)}
              </div>
            </> : <div className="flex min-h-64 flex-col items-start justify-center border border-border bg-card p-6">
              <p className="font-display text-xl">No listed paintings for this direction yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">Choose another direction or explore the full collection.</p>
              <button type="button" onClick={() => selectDirection('all')} className="mt-4 min-h-11 text-sm font-medium text-primary underline underline-offset-4">View all directions</button>
            </div>}
          </div>
        </div>
      </div>
    </section>
  );
}