import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import { useListedProducts } from '@/hooks/useListedProducts';
import ProductGridSkeleton from '@/components/product/ProductGridSkeleton';
import { getHomeProducts, homeCategories } from '@/lib/home-shopping';

const FeaturedProducts: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const { products, categories, isLoading } = useListedProducts();
  const visibleCategories = homeCategories.filter(c => c.id === 'all' || categories.some(listed => listed.id === c.id));
  const requested = params.get('category') || 'all';
  const category = visibleCategories.some(c => c.id === requested) ? requested : 'all';
  const selected = homeCategories.find(c => c.id === category)!;
  const visibleProducts = getHomeProducts(products, category);

  return (
    <section id="home-products" aria-label="Shop by category" className="py-6 md:py-10 bg-background">
      <div className="container-custom">
        <div className="flex gap-2 mb-5 -mx-4 px-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:shrink-0 [&>button]:whitespace-nowrap" role="group" aria-label="Product categories">
          {visibleCategories.map(c => (
            <button key={c.id} aria-pressed={category === c.id} className={`min-h-11 rounded-full border px-3 sm:px-5 text-xs sm:text-sm font-medium transition-colors ${category === c.id ? 'bg-primary border-primary text-primary-foreground' : 'bg-card border-border text-foreground hover:border-primary'}`} onClick={() => setParams(previous => { const next = new URLSearchParams(previous); if (c.id === 'all') next.delete('category'); else next.set('category', c.id); return next; }, { preventScrollReset: true })}>{c.label}</button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-[10px] md:text-xs uppercase tracking-[0.15em] text-primary font-semibold mb-1">Find your everyday ritual</p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold">{category === 'all' ? 'Best selling products' : selected.label}</h2>
          </div>
          <Link className="min-h-11 inline-flex items-center gap-1 text-xs sm:text-sm text-primary font-medium shrink-0" to={category === 'all' ? (categories.some(c => c.id === 'vastu-paintings') ? '/shop/vastu-paintings?sort=bestseller' : '/shop') : `/shop/${category}`}>View all<ArrowRight className="w-4 h-4" /></Link>
        </div>
        {isLoading ? <ProductGridSkeleton className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5" /> : <div data-testid="home-product-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {visibleProducts.map(product => <ProductCard key={product.id} product={product} compact />)}
        </div>}
        {!isLoading && !visibleProducts.length && <p className="text-muted-foreground py-6">No products found.</p>}
      </div>
    </section>
  );
};

export default FeaturedProducts;
