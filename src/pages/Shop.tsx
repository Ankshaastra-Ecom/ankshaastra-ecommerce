
// import React, { useState, useMemo, useCallback } from 'react';
// import { useParams, Link, Navigate, useSearchParams } from 'react-router-dom';
// import { Filter, ChevronDown, Grid3X3, LayoutList, SlidersHorizontal, X } from 'lucide-react';
// import allProductsBanner from '@/assets/banners/all-products-banner.jpg';
// import rudrakshaBanner from '@/assets/banners/rudraksha-banner.jpg';
// import crystalsBanner from '@/assets/banners/crystals-banner.jpg';
// import malaBanner from '@/assets/banners/mala-banner.jpg';
// import gemstonesBanner from '@/assets/banners/gemstones-banner.jpg';
// import yantraBanner from '@/assets/banners/yantra-banner.jpg';
// import miscellaneousBanner from '@/assets/banners/miscellaneous-banner.jpg';
// import vastuPaintingsBanner from '@/assets/paintings/vastu-category-hero.webp';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';
// import { VastuHeaderBanner, VastuBottomSections } from '@/components/product/VastuPromo';
// import ProductCard from '@/components/product/ProductCard';
// import VastuDirectionGuide from '@/components/product/VastuDirectionGuide';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Checkbox } from '@/components/ui/checkbox';
// import { Slider } from '@/components/ui/slider';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import {
//   Sheet,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
//   SheetTrigger,
// } from '@/components/ui/sheet';
// import { categories as allCategories } from '@/data/products';
// import { useListedProducts } from '@/hooks/useListedProducts';
// import { useShopifyCatalog } from '@/hooks/useShopifyCommerce';
// import { liveOffers } from '@/lib/shop-pricing';
// import ProductGridSkeleton from '@/components/product/ProductGridSkeleton';
// import { Skeleton } from '@/components/ui/skeleton';
// import SEO from '@/components/SEO';
// import { matchesDiscovery, intentions } from '@/lib/shop-discovery';
// import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
// import PullToRefreshIndicator from '@/components/ui/PullToRefreshIndicator';

// const categoryBanners: Record<string, string> = {
//   all: allProductsBanner,
//   rudraksha: rudrakshaBanner,
//   crystals: crystalsBanner,
//   mala: malaBanner,
//   gemstones: gemstonesBanner,
//   yantra: yantraBanner,
//   miscellaneous: miscellaneousBanner,
//   'vastu-paintings': vastuPaintingsBanner,
// };

// const Shop: React.FC = () => {
//   const { category } = useParams<{ category?: string }>();
//   const { products, categories, isLoading } = useListedProducts();
//   const { data: catalog } = useShopifyCatalog();
//   const offers = useMemo(() => catalog ? liveOffers(products, catalog) : undefined, [products, catalog]);
//   const [searchParams, setSearchParams] = useSearchParams();
//   const sortBy = searchParams.get('sort') || 'featured';
//   const query = searchParams.get('q') || '';
//   const intention = searchParams.get('intention') || '';
//   const setParam = (key: string, value: string) => setSearchParams(previous => { const next = new URLSearchParams(previous); if (value) next.set(key, value); else next.delete(key); return next; }, { preventScrollReset: true });
//   const setSortBy = (value: string) => setParam('sort', value);
//   const [priceRange, setPriceRange] = useState([0, 60000]);
//   const [chosenCategories, setSelectedCategories] = useState<string[]>(category ? [category] : []);
//   const [inStockOnly, setInStockOnly] = useState(false);
//   const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
//   const [refreshKey, setRefreshKey] = useState(0);

//   const handleRefresh = useCallback(async () => {
//     await new Promise(r => setTimeout(r, 600));
//     setRefreshKey(k => k + 1);
//   }, []);

//   const { containerRef, pullDistance, refreshing } = usePullToRefresh({ onRefresh: handleRefresh });

//   const currentCategory = (isLoading ? allCategories : categories).find(c => c.id === category);
//   // A category that Shopify no longer lists cannot keep filtering the page.
//   const selectedCategories = useMemo(() => isLoading ? chosenCategories : chosenCategories.filter(id => categories.some(c => c.id === id)), [chosenCategories, categories, isLoading]);

//   const filteredProducts = useMemo(() => {
//     let result = products.filter(p => matchesDiscovery(p, query, intention));

//     // Filter by category
//     if (selectedCategories.length > 0) {
//       result = result.filter(p => selectedCategories.includes(p.category));
//     } else if (category) {
//       result = result.filter(p => p.category === category);
//     }

//     // Price and stock come from Shopify. Without it, these filters are skipped rather than run on saved values.
//     const priceOf = (id: string) => offers?.get(id)?.price ?? 0;
//     if (offers) {
//       // The top of the slider means no upper limit.
//       result = result.filter(p => priceOf(p.id) >= priceRange[0] && (priceRange[1] >= 60000 || priceOf(p.id) <= priceRange[1]));
//       if (inStockOnly) result = result.filter(p => offers.get(p.id)?.inStock);
//     }

//     // Sort
//     switch (sortBy) {
//       case 'price-low':
//         result.sort((a, b) => priceOf(a.id) - priceOf(b.id));
//         break;
//       case 'price-high':
//         result.sort((a, b) => priceOf(b.id) - priceOf(a.id));
//         break;
//       case 'newest':
//         result.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
//         break;
//       case 'bestseller':
//         result.sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0));
//         break;
//       default:
//         result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
//     }

//     return result;
//   }, [products, offers, category, selectedCategories, priceRange, inStockOnly, sortBy, query, intention]);

//   const handleCategoryChange = (categoryId: string) => {
//     setSelectedCategories(prev =>
//       prev.includes(categoryId)
//         ? prev.filter(c => c !== categoryId)
//         : [...prev, categoryId]
//     );
//   };

//   const clearFilters = () => {
//     setSelectedCategories([]);
//     setPriceRange([0, 60000]);
//     setInStockOnly(false);
//     setSearchParams(previous => { const next = new URLSearchParams(previous); ['q', 'intention'].forEach(k => next.delete(k)); return next; });
//   };

//   const FiltersContent = () => (
//     <div className="space-y-6">
//       {/* Categories */}
//       <div>
//         <h3 className="font-display font-semibold text-foreground mb-4">Categories</h3>
//         <div className="space-y-3">
//           {isLoading && <Skeleton aria-label="Loading categories" className="h-5 w-full" />}
//           {categories.map((cat) => (
//             <label key={cat.id} className="flex items-center gap-3 cursor-pointer">
//               <Checkbox
//                 checked={selectedCategories.includes(cat.id)}
//                 onCheckedChange={() => handleCategoryChange(cat.id)}
//               />
//               <span className="text-sm text-foreground">{cat.name}</span>
//               <span className="text-xs text-muted-foreground ml-auto">
//                 ({products.filter(p => p.category === cat.id).length})
//               </span>
//             </label>
//           ))}
//         </div>
//       </div>

//       {/* Price Range */}
//       <div>
//         <h3 className="font-display font-semibold text-foreground mb-4">Price Range</h3>
//         <div className="px-2">
//           <Slider
//             value={priceRange}
//             onValueChange={setPriceRange}
//             min={0}
//             max={60000}
//             step={500}
//             className="mb-4"
//           />
//           <div className="flex items-center justify-between text-sm text-muted-foreground">
//             <span>₹{priceRange[0].toLocaleString()}</span>
//             <span>₹{priceRange[1].toLocaleString()}</span>
//           </div>
//         </div>
//       </div>

//       {/* Availability */}
//       <div>
//         <h3 className="font-display font-semibold text-foreground mb-4">Availability</h3>
//         <label className="flex items-center gap-3 cursor-pointer">
//           <Checkbox
//             checked={inStockOnly}
//             onCheckedChange={(checked) => setInStockOnly(checked as boolean)}
//           />
//           <span className="text-sm text-foreground">In Stock Only</span>
//         </label>
//       </div>

//       {/* Clear Filters */}
//       <Button variant="outline" className="w-full" onClick={clearFilters}>
//         Clear All Filters
//       </Button>
//     </div>
//   );

//   const shopTitle = currentCategory ? `Buy ${currentCategory.name} Online` : 'Shop All Spiritual Products';
//   const shopDesc = currentCategory
//     ? `Browse authentic ${currentCategory.name} at Ankshaastra. ${currentCategory.description}. Free shipping across India.`
//     : 'Browse 50+ authentic Rudraksha, crystal bracelets, Yantras & spiritual products. Lab-certified, energized with Vedic mantras. Free shipping across India.';

//   const gridClass = `grid ${category === 'vastu-paintings' ? 'grid-cols-2 gap-x-3 gap-y-6 md:gap-6' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'}`;

//   if (category && !currentCategory) return <Navigate to="/shop" replace />;

//   return (
//     <div className={`min-h-screen flex flex-col ${category === 'vastu-paintings' ? 'atelier-theme' : ''}`} ref={containerRef}>
//       <PullToRefreshIndicator pullDistance={pullDistance} refreshing={refreshing} />
//       <SEO
//         title={shopTitle}
//         description={shopDesc}
//         canonical={category ? `/shop/${category}` : '/shop'}
//       />
//       <Header />
//       <main className="flex-1">
//         {/* Vastu Paintings promo header (category page only) */}
//         {category === 'vastu-paintings' && <VastuHeaderBanner />}
//         {category === 'vastu-paintings' && <VastuDirectionGuide />}
//         {/* Hero Banner (hidden on Vastu Paintings: only the promo header image is shown there) */}
//         {category === 'vastu-paintings' ? (
//           null
//         ) : (
//           <div className="relative py-16 md:py-24 overflow-hidden min-h-[220px] md:min-h-[280px]">
//             {/* Banner Image */}
//             <img 
//               src={categoryBanners[category || 'all']} 
//               alt={currentCategory ? currentCategory.name : 'All Products'}
//               className="absolute inset-0 w-full h-full object-cover"
//             />
//             {/* Dark Overlay */}
//             <div className="absolute inset-0 bg-foreground/60" />
//             <div className="absolute inset-0 pattern-mandala opacity-10" />
          
//             <div className="container-custom relative z-10">
//               <nav className="text-sm text-cream/60 mb-4">
//                 <Link to="/" className="hover:text-gold transition-colors">Home</Link>
//                 <span className="mx-2">/</span>
//                 <Link to="/shop" className="hover:text-gold transition-colors">Shop</Link>
//                 {currentCategory && (
//                   <>
//                     <span className="mx-2">/</span>
//                     <span className="text-cream">{currentCategory.name}</span>
//                   </>
//                 )}
//               </nav>
//               <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-cream drop-shadow-lg">
//                 {currentCategory ? currentCategory.name : 'All Products'}
//               </h1>
//               {currentCategory && (
//                 <p className="text-cream/80 mt-3 max-w-2xl text-lg drop-shadow">{currentCategory.description}</p>
//               )}
//             </div>
//           </div>
//         )}

//         <div className={`container-custom ${category === 'vastu-paintings' ? 'py-10 md:py-14' : 'py-8'}`}>
//           <div className="flex gap-8">
//             {/* Desktop Sidebar */}
//             <aside className="hidden lg:block w-64 flex-shrink-0">
//               <div className="sticky top-24">
//                 <div className="flex items-center justify-between mb-6">
//                   <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
//                     <SlidersHorizontal className="w-5 h-5" />
//                     Filters
//                   </h2>
//                 </div>
//                 <FiltersContent />
//               </div>
//             </aside>

//             {/* Main Content */}
//             <div className="flex-1 min-w-0">
//               {/* Toolbar */}
//               <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-border">
//                 <p className="text-muted-foreground">
//                   {category === 'vastu-paintings' ? 'The collection · ' : 'Showing '}<span className="font-medium text-foreground">{isLoading ? '…' : filteredProducts.length}</span> {category === 'vastu-paintings' ? 'artworks' : 'products'}
//                 </p>

//                 <div className="flex items-center gap-4">
//                   {/* Mobile Filter Button */}
//                   <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
//                     <SheetTrigger asChild className="lg:hidden">
//                       <Button variant="outline" size="sm">
//                         <Filter className="w-4 h-4 mr-2" />
//                         Filters
//                       </Button>
//                     </SheetTrigger>
//                     <SheetContent side="left" className="w-full sm:w-80">
//                       <SheetHeader>
//                         <SheetTitle className="flex items-center gap-2">
//                           <SlidersHorizontal className="w-5 h-5" />
//                           Filters
//                         </SheetTitle>
//                       </SheetHeader>
//                       <div className="mt-6">
//                         <FiltersContent />
//                       </div>
//                     </SheetContent>
//                   </Sheet>

//                   {/* Sort */}
//                   <Select value={sortBy} onValueChange={setSortBy}>
//                     <SelectTrigger aria-label="Sort products" className="w-[180px] min-h-11">
//                       <SelectValue placeholder="Sort by" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="featured">Featured</SelectItem>
//                       <SelectItem value="bestseller">Best Selling</SelectItem>
//                       <SelectItem value="price-low">Price: Low to High</SelectItem>
//                       <SelectItem value="price-high">Price: High to Low</SelectItem>
//                       <SelectItem value="newest">Newest</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               <div className="grid sm:grid-cols-2 gap-3 mb-5">
//                 <Input aria-label="Search products" placeholder="Search products or benefits" value={query} onChange={e => setParam('q', e.target.value)} className="min-h-11" />
//                 <select aria-label="Shop by intention" value={intention} onChange={e => setParam('intention', e.target.value)} className="min-h-11 rounded-md border border-input bg-background px-3 text-sm"><option value="">All intentions</option>{intentions.map(i => <option key={i.id} value={i.id}>{i.label}</option>)}</select>
//               </div>
//               {/* Active Filters */}
//               {(selectedCategories.length > 0 || inStockOnly || priceRange[0] > 0 || priceRange[1] < 60000) && (
//                 <div className="flex flex-wrap items-center gap-2 mb-6">
//                   <span className="text-sm text-muted-foreground">Active filters:</span>
//                   {selectedCategories.map(catId => {
//                     const cat = allCategories.find(c => c.id === catId);
//                     return (
//                       <button
//                         key={catId}
//                         onClick={() => handleCategoryChange(catId)}
//                         className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm hover:bg-primary/20 transition-colors"
//                       >
//                         {cat?.name}
//                         <X className="w-3 h-3" />
//                       </button>
//                     );
//                   })}
//                   {inStockOnly && (
//                     <button
//                       onClick={() => setInStockOnly(false)}
//                       className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm hover:bg-primary/20 transition-colors"
//                     >
//                       In Stock
//                       <X className="w-3 h-3" />
//                     </button>
//                   )}
//                   <button
//                     onClick={clearFilters}
//                     className="text-sm text-muted-foreground hover:text-foreground underline"
//                   >
//                     Clear all
//                   </button>
//                 </div>
//               )}

//               {/* Products Grid */}
//               {isLoading ? (
//                 <ProductGridSkeleton count={6} className={gridClass} />
//               ) : filteredProducts.length > 0 ? (
//                 <div className={gridClass}>
//                   {filteredProducts.map((product) => (
//                     <ProductCard key={product.id} product={product} />
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-16">
//                   <p className="text-xl text-muted-foreground mb-4">No products found</p>
//                   <Button onClick={clearFilters}>Clear Filters</Button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </main>
//       <Footer beforeNewsletter={category === 'vastu-paintings' ? <VastuBottomSections /> : undefined} />
//     </div>
//   );
// };

// export default Shop;



import React, { useState, useMemo, useCallback } from 'react';
import { useParams, Link, Navigate, useSearchParams } from 'react-router-dom';
import { Filter, ChevronDown, Grid3X3, LayoutList, SlidersHorizontal, X } from 'lucide-react';
import allProductsBanner from '@/assets/banners/all-products-banner.jpg';
import rudrakshaBanner from '@/assets/banners/rudraksha-banner.jpg';
import crystalsBanner from '@/assets/banners/crystals-banner.jpg';
import malaBanner from '@/assets/banners/mala-banner.jpg';
import gemstonesBanner from '@/assets/banners/gemstones-banner.jpg';
import yantraBanner from '@/assets/banners/yantra-banner.jpg';
import miscellaneousBanner from '@/assets/banners/miscellaneous-banner.jpg';
import vastuPaintingsBanner from '@/assets/paintings/vastu-category-hero.webp';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { VastuHeaderBanner, VastuBottomSections } from '@/components/product/VastuPromo';
import ProductCard from '@/components/product/ProductCard';
import VastuDirectionGuide from '@/components/product/VastuDirectionGuide';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { categories as allCategories } from '@/data/products';
import { useListedProducts } from '@/hooks/useListedProducts';
import { useShopifyCatalog } from '@/hooks/useShopifyCommerce';
import { liveOffers } from '@/lib/shop-pricing';
import ProductGridSkeleton from '@/components/product/ProductGridSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import SEO from '@/components/SEO';
import { matchesDiscovery, intentions } from '@/lib/shop-discovery';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import PullToRefreshIndicator from '@/components/ui/PullToRefreshIndicator';

const categoryBanners: Record<string, string> = {
  all: allProductsBanner,
  rudraksha: rudrakshaBanner,
  crystals: crystalsBanner,
  mala: malaBanner,
  gemstones: gemstonesBanner,
  yantra: yantraBanner,
  miscellaneous: miscellaneousBanner,
  'vastu-paintings': vastuPaintingsBanner,
};

const Shop: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const { products, categories, isLoading } = useListedProducts();
  const { data: catalog } = useShopifyCatalog();
  const offers = useMemo(() => catalog ? liveOffers(products, catalog) : undefined, [products, catalog]);
  const [searchParams, setSearchParams] = useSearchParams();
  const sortBy = searchParams.get('sort') || 'featured';
  const query = searchParams.get('q') || '';
  const intention = searchParams.get('intention') || '';
  const setParam = (key: string, value: string) => setSearchParams(previous => { const next = new URLSearchParams(previous); if (value) next.set(key, value); else next.delete(key); return next; }, { preventScrollReset: true });
  const setSortBy = (value: string) => setParam('sort', value);
  const [priceRange, setPriceRange] = useState([0, 60000]);
  const [chosenCategories, setSelectedCategories] = useState<string[]>(category ? [category] : []);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = useCallback(async () => {
    await new Promise(r => setTimeout(r, 600));
    setRefreshKey(k => k + 1);
  }, []);

  const { containerRef, pullDistance, refreshing } = usePullToRefresh({ onRefresh: handleRefresh });

  const currentCategory = (isLoading ? allCategories : categories).find(c => c.id === category);
  // A category that Shopify no longer lists cannot keep filtering the page.
  const selectedCategories = useMemo(() => isLoading ? chosenCategories : chosenCategories.filter(id => categories.some(c => c.id === id)), [chosenCategories, categories, isLoading]);

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => matchesDiscovery(p, query, intention));

    // Filter by category
    if (selectedCategories.length > 0) {
      result = result.filter(p => selectedCategories.includes(p.category));
    } else if (category) {
      result = result.filter(p => p.category === category);
    }

    // Price and stock come from Shopify. Without it, these filters are skipped rather than run on saved values.
    const priceOf = (id: string) => offers?.get(id)?.price ?? 0;
    if (offers) {
      // The top of the slider means no upper limit.
      result = result.filter(p => priceOf(p.id) >= priceRange[0] && (priceRange[1] >= 60000 || priceOf(p.id) <= priceRange[1]));
      if (inStockOnly) result = result.filter(p => offers.get(p.id)?.inStock);
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => priceOf(a.id) - priceOf(b.id));
        break;
      case 'price-high':
        result.sort((a, b) => priceOf(b.id) - priceOf(a.id));
        break;
      case 'newest':
        // Shopify-only paintings have no number and are the newest additions.
        result.sort((a, b) => (parseInt(b.id.split('-')[1]) || 1e9) - (parseInt(a.id.split('-')[1]) || 1e9));
        break;
      case 'bestseller':
        result.sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0));
        break;
      default:
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }, [products, offers, category, selectedCategories, priceRange, inStockOnly, sortBy, query, intention]);

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 60000]);
    setInStockOnly(false);
    setSearchParams(previous => { const next = new URLSearchParams(previous); ['q', 'intention'].forEach(k => next.delete(k)); return next; });
  };

  const FiltersContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="font-display font-semibold text-foreground mb-4">Categories</h3>
        <div className="space-y-3">
          {isLoading && <Skeleton aria-label="Loading categories" className="h-5 w-full" />}
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-3 cursor-pointer">
              <Checkbox
                checked={selectedCategories.includes(cat.id)}
                onCheckedChange={() => handleCategoryChange(cat.id)}
              />
              <span className="text-sm text-foreground">{cat.name}</span>
              <span className="text-xs text-muted-foreground ml-auto">
                ({products.filter(p => p.category === cat.id).length})
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-display font-semibold text-foreground mb-4">Price Range</h3>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={setPriceRange}
            min={0}
            max={60000}
            step={500}
            className="mb-4"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>₹{priceRange[0].toLocaleString()}</span>
            <span>₹{priceRange[1].toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Availability */}
      <div>
        <h3 className="font-display font-semibold text-foreground mb-4">Availability</h3>
        <label className="flex items-center gap-3 cursor-pointer">
          <Checkbox
            checked={inStockOnly}
            onCheckedChange={(checked) => setInStockOnly(checked as boolean)}
          />
          <span className="text-sm text-foreground">In Stock Only</span>
        </label>
      </div>

      {/* Clear Filters */}
      <Button variant="outline" className="w-full" onClick={clearFilters}>
        Clear All Filters
      </Button>
    </div>
  );

  const shopTitle = currentCategory ? `Buy ${currentCategory.name} Online` : 'Shop All Spiritual Products';
  const shopDesc = currentCategory
    ? `Browse authentic ${currentCategory.name} at Ankshaastra. ${currentCategory.description}. Free shipping across India.`
    : 'Browse 50+ authentic Rudraksha, crystal bracelets, Yantras & spiritual products. Lab-certified, energized with Vedic mantras. Free shipping across India.';

  const gridClass = `grid ${category === 'vastu-paintings' ? 'grid-cols-2 gap-x-3 gap-y-6 md:gap-6' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'}`;

  if (category && !currentCategory) return <Navigate to="/shop" replace />;

  return (
    <div className={`min-h-screen flex flex-col ${category === 'vastu-paintings' ? 'atelier-theme' : ''}`} ref={containerRef}>
      <PullToRefreshIndicator pullDistance={pullDistance} refreshing={refreshing} />
      <SEO
        title={shopTitle}
        description={shopDesc}
        canonical={category ? `/shop/${category}` : '/shop'}
      />
      <Header />
      <main className="flex-1">
        {/* Vastu Paintings promo header (category page only) */}
        {category === 'vastu-paintings' && <VastuHeaderBanner />}
        {category === 'vastu-paintings' && <VastuDirectionGuide />}
        {/* Hero Banner (hidden on Vastu Paintings: only the promo header image is shown there) */}
        {category === 'vastu-paintings' ? (
          null
        ) : (
          <div className="relative py-16 md:py-24 overflow-hidden min-h-[220px] md:min-h-[280px]">
            {/* Banner Image */}
            <img 
              src={categoryBanners[category || 'all']} 
              alt={currentCategory ? currentCategory.name : 'All Products'}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-foreground/60" />
            <div className="absolute inset-0 pattern-mandala opacity-10" />
          
            <div className="container-custom relative z-10">
              <nav className="text-sm text-cream/60 mb-4">
                <Link to="/" className="hover:text-gold transition-colors">Home</Link>
                <span className="mx-2">/</span>
                <Link to="/shop" className="hover:text-gold transition-colors">Shop</Link>
                {currentCategory && (
                  <>
                    <span className="mx-2">/</span>
                    <span className="text-cream">{currentCategory.name}</span>
                  </>
                )}
              </nav>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-cream drop-shadow-lg">
                {currentCategory ? currentCategory.name : 'All Products'}
              </h1>
              {currentCategory && (
                <p className="text-cream/80 mt-3 max-w-2xl text-lg drop-shadow">{currentCategory.description}</p>
              )}
            </div>
          </div>
        )}

        <div className={`container-custom ${category === 'vastu-paintings' ? 'py-10 md:py-14' : 'py-8'}`}>
          <div className="flex gap-8">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
                    <SlidersHorizontal className="w-5 h-5" />
                    Filters
                  </h2>
                </div>
                <FiltersContent />
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-border">
                <p className="text-muted-foreground">
                  {category === 'vastu-paintings' ? 'The collection · ' : 'Showing '}<span className="font-medium text-foreground">{isLoading ? '…' : filteredProducts.length}</span> {category === 'vastu-paintings' ? 'artworks' : 'products'}
                </p>

                <div className="flex items-center gap-4">
                  {/* Mobile Filter Button */}
                  <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                    <SheetTrigger asChild className="lg:hidden">
                      <Button variant="outline" size="sm">
                        <Filter className="w-4 h-4 mr-2" />
                        Filters
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-full sm:w-80">
                      <SheetHeader>
                        <SheetTitle className="flex items-center gap-2">
                          <SlidersHorizontal className="w-5 h-5" />
                          Filters
                        </SheetTitle>
                      </SheetHeader>
                      <div className="mt-6">
                        <FiltersContent />
                      </div>
                    </SheetContent>
                  </Sheet>

                  {/* Sort */}
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger aria-label="Sort products" className="w-[180px] min-h-11">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="featured">Featured</SelectItem>
                      <SelectItem value="bestseller">Best Selling</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 mb-5">
                <Input aria-label="Search products" placeholder="Search products or benefits" value={query} onChange={e => setParam('q', e.target.value)} className="min-h-11" />
                <select aria-label="Shop by intention" value={intention} onChange={e => setParam('intention', e.target.value)} className="min-h-11 rounded-md border border-input bg-background px-3 text-sm"><option value="">All intentions</option>{intentions.map(i => <option key={i.id} value={i.id}>{i.label}</option>)}</select>
              </div>
              {/* Active Filters */}
              {(selectedCategories.length > 0 || inStockOnly || priceRange[0] > 0 || priceRange[1] < 60000) && (
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  <span className="text-sm text-muted-foreground">Active filters:</span>
                  {selectedCategories.map(catId => {
                    const cat = allCategories.find(c => c.id === catId);
                    return (
                      <button
                        key={catId}
                        onClick={() => handleCategoryChange(catId)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm hover:bg-primary/20 transition-colors"
                      >
                        {cat?.name}
                        <X className="w-3 h-3" />
                      </button>
                    );
                  })}
                  {inStockOnly && (
                    <button
                      onClick={() => setInStockOnly(false)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm hover:bg-primary/20 transition-colors"
                    >
                      In Stock
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={clearFilters}
                    className="text-sm text-muted-foreground hover:text-foreground underline"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Products Grid */}
              {isLoading ? (
                <ProductGridSkeleton count={6} className={gridClass} />
              ) : filteredProducts.length > 0 ? (
                <div className={gridClass}>
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-xl text-muted-foreground mb-4">No products found</p>
                  <Button onClick={clearFilters}>Clear Filters</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer beforeNewsletter={category === 'vastu-paintings' ? <VastuBottomSections /> : undefined} />
    </div>
  );
};

export default Shop;
