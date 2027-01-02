import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useListedProducts } from '@/hooks/useListedProducts';
import { useCommerceProduct } from '@/hooks/useShopifyCommerce';
import { paintingCollections, productsForPaintingCollection } from '@/lib/home-shopping';
import type { Product } from '@/data/products';
import WatermarkImage from '@/components/product/WatermarkImage';
import ProductGridSkeleton from '@/components/product/ProductGridSkeleton';

const CollectionCard: React.FC<{ title: string; query: string; artwork: Product }> = ({ title, query, artwork }) => {
  const { product } = useCommerceProduct(artwork);
  return <Link to={`/shop/vastu-paintings${query ? `?q=${encodeURIComponent(query)}` : ''}`} aria-label={title}
    className="group block border border-border bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
    <div className="aspect-square overflow-hidden bg-muted">
      <WatermarkImage src={product.image} alt={title} className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
    </div>
    <div className="flex min-h-20 items-center justify-between gap-2 px-3 py-4 md:px-5">
      <h3 className="font-display text-base md:text-xl leading-snug">{title}</h3>
      <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
    </div>
  </Link>;
};

const PaintingCollections: React.FC = () => {
  const { products, isLoading } = useListedProducts();
  const collections = paintingCollections.map(collection => ({ ...collection, artwork: productsForPaintingCollection(products, collection.query)[0] })).filter(c => c.artwork);
  if (!isLoading && !collections.length) return null;
  return <section aria-label="Shop By Collection" className="bg-background py-8 md:py-14">
    <div className="container-custom">
      <h2 className="font-display text-2xl md:text-4xl font-normal mb-6 md:mb-8 text-center">Shop By Collection</h2>
      {isLoading ? <ProductGridSkeleton className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5" /> :
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {collections.map(c => <CollectionCard key={c.title} title={c.title} query={c.query} artwork={c.artwork} />)}
        </div>}
    </div>
  </section>;
};

export default PaintingCollections;