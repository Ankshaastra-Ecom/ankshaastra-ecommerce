import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder cards; the parent supplies the same grid classes as the real cards. */
const ProductGridSkeleton: React.FC<{ count?: number; className: string }> = ({ count = 4, className }) => (
  <div role="status" aria-label="Loading products" className={className}>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="border border-border bg-card">
        <Skeleton className="aspect-square w-full rounded-none" />
        <div className="space-y-3 p-3 sm:p-5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-6 w-24" />
        </div>
      </div>
    ))}
  </div>
);

export default ProductGridSkeleton;
