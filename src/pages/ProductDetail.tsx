
// import React, { useState, useEffect, useCallback } from 'react';
// import { useParams, Link, useNavigate } from 'react-router-dom';
// import { Star, ShoppingCart, Heart, Truck, Shield, Minus, Plus, ZoomIn, Share2, Copy, MessageCircle, ChevronDown, Ruler, Frame, Sparkles, CheckCircle2 } from 'lucide-react';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';
// import { VastuBottomSections } from '@/components/product/VastuPromo';
// import ProductCard from '@/components/product/ProductCard';
// import WatermarkImage from '@/components/product/WatermarkImage';
// import ImageZoom from '@/components/product/ImageZoom';
// import ProductReviews from '@/components/product/ProductReviews';
// import StockWarning from '@/components/product/StockWarning';
// import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether';
// import MobileImageCarousel from '@/components/product/MobileImageCarousel';
// import AddToCartAnimation from '@/components/cart/AddToCartAnimation';
// import { useIsMobile } from '@/hooks/use-mobile';
// import StickyAddToCart from '@/components/product/StickyAddToCart';
// import PincodeChecker from '@/components/checkout/PincodeChecker';
// import DeliveryPolicySummary from '@/components/product/DeliveryPolicySummary';
// import AuthenticityBadge from '@/components/product/AuthenticityBadge';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { getProductById, products, type PaintingFrameId, type Product } from '@/data/products';
// import { getPaintingCartProduct } from '@/lib/painting-selection';
// import { useCommerceProduct } from '@/hooks/useShopifyCommerce';
// import ShopifyDescription from '@/components/product/ShopifyDescription';
// import { findVariant } from '@/lib/shopify-storefront';
// import SEO from '@/components/SEO';
// import { useCart } from '@/context/CartContext';
// import { useRecentlyViewed } from '@/hooks/use-recently-viewed';
// import { toast } from '@/hooks/use-toast';

// const ProductDetail: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const { addItem, isInCart } = useCart();
//   const [quantity, setQuantity] = useState(1);
//   const [selectedImageIndex, setSelectedImageIndex] = useState(0);
//   const [zoomOpen, setZoomOpen] = useState(false);
//   const [showCartAnimation, setShowCartAnimation] = useState(false);
//   const [sizeIndex, setSizeIndex] = useState(0);
//   const [frameId, setFrameId] = useState<PaintingFrameId>('gallery-wrap');
//   const isMobile = useIsMobile();
//   const recentlyViewed = useRecentlyViewed(id);

//   // Reset state when product ID changes (navigation to different product)
//   useEffect(() => {
//     setSelectedImageIndex(0);
//     setQuantity(1);
//     setSizeIndex(0);
//     setFrameId('gallery-wrap');
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   }, [id]);

//   const editorialProduct = id ? getProductById(id) : undefined;
//   const editorialSize = editorialProduct?.sizeOptions?.[sizeIndex];
//   const editorialFrame = editorialProduct?.frameOptions?.find(f => f.id === frameId);
//   // Shopify decides the variant, its price and whether it can be bought.
//   const commerce = useCommerceProduct(
//     editorialProduct ?? ({ id: '', name: '', category: '', price: 0, image: '', rating: 0, reviews: 0, description: '', benefits: [], specifications: {}, inStock: false } as Product),
//     editorialSize && editorialFrame ? { size: editorialSize.label, frame: editorialFrame.name } : undefined,
//   );
//   const product = editorialProduct ? commerce.product : undefined;
//   const shopifyPriceFor = (size?: string, frame?: string) => {
//     const v = commerce.shopifyProduct && size && frame ? findVariant(commerce.shopifyProduct, { size, frame }) : undefined;
//     return v ? `₹${Number(v.price.amount).toLocaleString('en-IN')}${v.availableForSale ? '' : ' (sold out)'}` : 'Unavailable';
//   };

//   const handleCartAnimationComplete = useCallback(() => {
//     setShowCartAnimation(false);
//   }, []);

//   if (!product) {
//     return (
//       <div className="min-h-screen flex flex-col">
//         <Header />
//         <main className="flex-1 flex items-center justify-center">
//           <div className="text-center">
//             <h1 className="text-2xl font-display font-bold mb-4">Product Not Found</h1>
//             <Button asChild>
//               <Link to="/shop">Back to Shop</Link>
//             </Button>
//           </div>
//         </main>
//         <Footer />
//       </div>
//     );
//   }

//   const sizeOptions = product.sizeOptions;
//   const frameOptions = product.frameOptions;
//   const selectedSize = sizeOptions?.[sizeIndex];
//   const unitPrice = product.price;
//   const selectedFrameName = frameOptions?.find(f => f.id === frameId)?.name;

//   // Each size + frame combination is a distinct cart line item
//   const cartProduct = sizeOptions ? { ...getPaintingCartProduct(product, sizeIndex, frameId), price: product.price, shopifyVariantId: product.shopifyVariantId, inStock: product.inStock } : product;

//   const discount = product.originalPrice
//     ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
//     : 0;

//   const relatedProducts = products
//     .filter(p => p.category === product.category && p.id !== product.id)
//     .slice(0, 4);

//   const handleAddToCart = async () => {
//     if (await addItem(cartProduct, quantity)) setShowCartAnimation(true);
//   };

//   const handleBuyNow = async () => {
//     if (isInCart(cartProduct.id) || await addItem(cartProduct, quantity)) navigate('/cart');
//   };

//   const productJsonLd = {
//     '@context': 'https://schema.org',
//     '@type': 'Product',
//     name: product.name,
//     ...(product.description ? { description: product.description } : {}),
//     image: product.images?.[0] || product.image,
//     brand: { '@type': 'Brand', name: 'Ankshaastra' },
//     offers: {
//       '@type': 'Offer',
//       price: unitPrice,
//       priceCurrency: product.currency ?? 'INR',
//       // No availability is claimed while Shopify could not be reached.
//       ...(commerce.isError ? {} : { availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' }),
//       seller: { '@type': 'Organization', name: 'Ankshaastra' },
//     },
//     aggregateRating: {
//       '@type': 'AggregateRating',
//       ratingValue: product.rating.toFixed(1),
//       reviewCount: product.reviews,
//     },
//   };

//   const breadcrumbs = [
//     { name: 'Home', url: '/' },
//     { name: 'Shop', url: '/shop' },
//     { name: product.category.charAt(0).toUpperCase() + product.category.slice(1), url: `/shop/${product.category}` },
//     { name: product.name, url: `/product/${product.id}` },
//   ];

//   return (
//     <div className="min-h-screen flex flex-col">
//       <SEO
//         title={`${product.name} — Buy Online`}
//         description={product.description ? product.description.slice(0, 155) : `Buy ${product.name} online from Ankshaastra.`}
//         canonical={`/product/${product.id}`}
//         ogType="product"
//         jsonLd={productJsonLd}
//         breadcrumbs={breadcrumbs}
//       />
//       <Header />
//       <main className="flex-1">
//         {/* Breadcrumb */}
//         <div className="bg-muted/30 py-4">
//           <div className="container-custom">
//             <nav className="text-sm text-muted-foreground">
//               <Link to="/" className="hover:text-primary">Home</Link>
//               <span className="mx-2">/</span>
//               <Link to="/shop" className="hover:text-primary">Shop</Link>
//               <span className="mx-2">/</span>
//               <Link to={`/shop/${product.category}`} className="hover:text-primary capitalize">{product.category}</Link>
//               <span className="mx-2">/</span>
//               <span className="text-foreground">{product.name}</span>
//             </nav>
//           </div>
//         </div>

//         {/* Product Details */}
//         <section className="py-8 md:py-12">
//           <div className="container-custom">
//             <div className="grid lg:grid-cols-2 gap-6 lg:gap-12">
//               {/* Product Images */}
//               <div className="space-y-3">
//                 {/* Mobile: Swipe Carousel | Desktop: Static Image */}
//                 {isMobile && product.images && product.images.length > 1 ? (
//                   <MobileImageCarousel
//                     images={product.images}
//                     productName={product.name}
//                     discount={discount}
//                     bestSeller={product.bestSeller}
//                     onImageClick={() => setZoomOpen(true)}
//                     selectedIndex={selectedImageIndex}
//                     onSelect={setSelectedImageIndex}
//                   />
//                 ) : (
//                   <>
//                     {/* Main Image */}
//                     <div
//                       className="relative aspect-square max-h-[70vh] md:max-h-none rounded-xl md:rounded-2xl overflow-hidden bg-muted mx-auto w-full max-w-md md:max-w-none cursor-pointer group/zoom"
//                       onClick={() => setZoomOpen(true)}
//                     >
//                       <WatermarkImage
//                         src={product.images?.[selectedImageIndex] || product.image}
//                         alt={product.name}
//                         className="w-full h-full object-cover"
//                       />
//                       <div className="absolute inset-0 bg-black/0 group-hover/zoom:bg-black/10 transition-colors flex items-center justify-center">
//                         <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover/zoom:opacity-80 transition-opacity" />
//                       </div>
//                       {!product.sizeOptions?.length && discount > 0 && (
//                         <Badge className="absolute top-2 left-2 md:top-4 md:left-4 text-xs md:text-sm bg-destructive text-destructive-foreground">
//                           -{discount}% OFF
//                         </Badge>
//                       )}
//                       {product.bestSeller && (
//                         <Badge className="absolute top-2 right-2 md:top-4 md:right-4 text-xs md:text-sm bg-primary text-primary-foreground">
//                           Best Seller
//                         </Badge>
//                       )}
//                     </div>
                    
//                     {/* Thumbnail Gallery */}
//                     {product.images && product.images.length > 1 && (
//                       <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 px-1 justify-center md:justify-start">
//                         {product.images.map((img, index) => (
//                           <button
//                             key={index}
//                             onClick={() => setSelectedImageIndex(index)}
//                             className={`flex-shrink-0 w-14 h-14 md:w-20 md:h-20 rounded-md md:rounded-lg overflow-hidden border-2 transition-all ${
//                               selectedImageIndex === index
//                                 ? 'border-primary ring-2 ring-primary/20'
//                                 : 'border-border hover:border-primary/50'
//                             }`}
//                           >
//                             <img
//                               src={img}
//                               alt={`${product.name} view ${index + 1}`}
//                               className="w-full h-full object-cover"
//                             />
//                           </button>
//                         ))}
//                       </div>
//                     )}
//                   </>
//                 )}
//               </div>

//               {/* Product Info */}
//               <div>
//                 <p className="text-sm text-primary uppercase tracking-wider font-medium mb-2">
//                   {product.category}
//                 </p>
//                 <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
//                   {product.name}
//                 </h1>

//                 {/* Rating */}
//                 <div className="flex items-center gap-4 mb-6">
//                   <div className="flex items-center gap-1">
//                     {[...Array(5)].map((_, i) => (
//                       <Star
//                         key={i}
//                         className={`w-5 h-5 ${
//                           i < Math.floor(product.rating)
//                             ? 'text-gold fill-gold'
//                             : 'text-muted-foreground'
//                         }`}
//                       />
//                     ))}
//                   </div>
//                   <span className="text-muted-foreground">
//                     {product.rating.toFixed(1)} ({product.reviews} reviews)
//                   </span>
//                 </div>

//                 {/* Price */}
//                 <div className="flex items-center gap-4 mb-6">
//                   <span className="text-4xl font-bold text-primary">
//                     ₹{unitPrice.toLocaleString()}
//                   </span>
//                   {!product.sizeOptions?.length && product.originalPrice && (
//                     <span className="text-xl text-muted-foreground line-through">
//                       ₹{product.originalPrice.toLocaleString()}
//                     </span>
//                   )}
//                   {!product.sizeOptions?.length && discount > 0 && (
//                     <Badge variant="secondary" className="text-sage">
//                       You save ₹{(product.originalPrice! - product.price).toLocaleString()}
//                     </Badge>
//                   )}
//                 </div>

//                 {/* Description */}
//                 <ShopifyDescription html={product.descriptionHtml} status={commerce.descriptionStatus} />

//                 {/* Stock Status */}
//                 <div className="mb-6">
//                   {commerce.isError ? (
//                     <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-destructive/10 px-3 py-2">
//                       <span className="text-sm font-medium text-destructive">We couldn't load live price and availability right now.</span>
//                       <Button type="button" size="sm" variant="outline" onClick={commerce.retry}>Retry</Button>
//                     </div>
//                   ) : (
//                     <StockWarning stock={undefined} inStock={product.inStock} />
//                   )}
//                 </div>

//                 {/* Size & Frame Selection (Vastu Paintings) */}
//                 {sizeOptions && frameOptions && (
//                   <section aria-label="Customize your painting" className="relative mb-6 overflow-hidden rounded-[1.25rem] border border-primary/20 bg-card shadow-soft">
//                     <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-accent/10 blur-2xl" aria-hidden="true" />
//                     <div className="relative flex items-center gap-3 border-b border-primary/10 bg-gradient-to-br from-primary/15 via-primary/5 to-accent/10 px-4 py-4 sm:px-5">
//                       <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
//                         <Frame className="h-5 w-5" aria-hidden="true" />
//                       </span>
//                       <div className="min-w-0">
//                         <div className="flex items-center gap-2">
//                           <h2 className="font-display text-lg font-semibold text-foreground">Make it yours</h2>
//                           <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
//                         </div>
//                         <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">Choose your size and frame finish</p>
//                       </div>
//                     </div>

//                     <div className="relative space-y-5 p-4 sm:p-5">
//                       <div>
//                         <label htmlFor="painting-size" className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
//                           <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
//                             <Ruler className="h-4 w-4" aria-hidden="true" />
//                           </span>
//                           Select Size <span className="font-normal text-muted-foreground">(inches)</span>
//                           <span className="ml-auto text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Step 1</span>
//                         </label>
//                         <div className="relative">
//                           <select
//                             id="painting-size"
//                             value={sizeIndex}
//                             onChange={(event) => setSizeIndex(Number(event.target.value))}
//                             className="min-h-12 w-full appearance-none rounded-xl border border-primary/25 bg-background py-3 pl-4 pr-11 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25 sm:text-base"
//                           >
//                             {sizeOptions.map((size, i) => (
//                               <option key={size.label} value={i}>
//                                 {size.label.replace(' inch', '')} — {shopifyPriceFor(size.label, editorialFrame?.name)}
//                               </option>
//                             ))}
//                           </select>
//                           <span className="pointer-events-none absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-primary/10">
//                             <ChevronDown className="h-4 w-4 text-primary" aria-hidden="true" />
//                           </span>
//                         </div>
//                       </div>

//                       <div>
//                         <label htmlFor="painting-framing" className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
//                           <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
//                             <Frame className="h-4 w-4" aria-hidden="true" />
//                           </span>
//                           Select Framing
//                           <span className="ml-auto text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Step 2</span>
//                         </label>
//                         <div className="relative">
//                           <select
//                             id="painting-framing"
//                             value={frameId}
//                             onChange={(event) => setFrameId(event.target.value as PaintingFrameId)}
//                             aria-describedby="painting-framing-description"
//                             className="min-h-12 w-full appearance-none rounded-xl border border-primary/25 bg-background py-3 pl-4 pr-11 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25 sm:text-base"
//                           >
//                             {frameOptions.map((frame) => (
//                               <option key={frame.id} value={frame.id}>
//                                 {frame.id === 'gallery-wrap' ? 'Gallery Wrap' : frame.name} — {shopifyPriceFor(selectedSize?.label, frame.name)}
//                               </option>
//                             ))}
//                           </select>
//                           <span className="pointer-events-none absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-primary/10">
//                             <ChevronDown className="h-4 w-4 text-primary" aria-hidden="true" />
//                           </span>
//                         </div>
//                         <p id="painting-framing-description" className="mt-2.5 flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
//                           <Frame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
//                           <span>{frameOptions.find(frame => frame.id === frameId)?.description}</span>
//                         </p>
//                       </div>
//                     </div>

//                     <div aria-live="polite" aria-atomic="true" className="relative flex items-center justify-between gap-3 overflow-hidden border-t border-primary/10 bg-secondary px-4 py-4 text-secondary-foreground sm:px-5">
//                       <div className="pointer-events-none absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-primary/20 blur-2xl" aria-hidden="true" />
//                       <div className="relative flex min-w-0 items-center gap-3">
//                         <CheckCircle2 className="h-5 w-5 shrink-0 text-secondary-foreground/80" aria-hidden="true" />
//                         <div className="min-w-0">
//                           <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary-foreground/70">Your selection</p>
//                           <p className="mt-1 text-xs font-medium leading-relaxed sm:text-sm">{selectedSize?.label.replace(' inch', '″')} · {selectedFrameName?.replace(' (Pinecone Wood)', '')}</p>
//                         </div>
//                       </div>
//                       <span className="relative shrink-0 font-display text-xl font-bold sm:text-2xl">{product.inStock ? `₹${unitPrice.toLocaleString('en-IN')}` : 'Unavailable'}</span>
//                     </div>
//                   </section>
//                 )}

//                 {/* Quantity Selector */}
//                 <div className="flex items-center gap-4 mb-6">
//                   <span className="font-medium">Quantity:</span>
//                   <div className="flex items-center border border-border rounded-lg">
//                     <button
//                       onClick={() => setQuantity(Math.max(1, quantity - 1))}
//                       className="p-3 hover:bg-muted transition-colors"
//                       disabled={quantity <= 1}
//                     >
//                       <Minus className="w-4 h-4" />
//                     </button>
//                     <span className="w-12 text-center font-medium">{quantity}</span>
//                     <button
//                       onClick={() => setQuantity(quantity + 1)}
//                       className="p-3 hover:bg-muted transition-colors"
//                     >
//                       <Plus className="w-4 h-4" />
//                     </button>
//                   </div>
//                 </div>

//                 {/* Action Buttons */}
//                 <div className="flex flex-wrap items-center gap-2 mb-6">
//                   <Button size="lg" className="flex-1 min-h-12 text-base" onClick={handleBuyNow} disabled={!product.inStock}>Buy Now</Button>
//                   <Button size="icon" variant="outline" className="w-12 h-12 shrink-0 border-primary/40 text-primary" aria-label={isInCart(cartProduct.id) ? 'In Cart' : 'Add to Cart'} title={isInCart(cartProduct.id) ? 'In Cart' : 'Add to Cart'} onClick={handleAddToCart} disabled={!product.inStock || isInCart(cartProduct.id)}><ShoppingCart className="w-5 h-5" /></Button>
//                   <Button size="icon" variant="outline" className="w-12 h-12" aria-label="Save to wishlist"><Heart className="w-5 h-5" /></Button>
//                   <DropdownMenu>
//                     <DropdownMenuTrigger asChild>
//                       <Button size="lg" variant="outline" className="px-4">
//                         <Share2 className="w-5 h-5" />
//                       </Button>
//                     </DropdownMenuTrigger>
//                     <DropdownMenuContent align="end" className="w-48">
//                       <DropdownMenuItem onClick={() => {
//                         const url = `${window.location.origin}/product/${product.id}`;
//                         const text = `Check out ${product.name} — ₹${product.price.toLocaleString()} on Ankshaastra!\n${url}`;
//                         window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
//                       }}>
//                         <MessageCircle className="w-4 h-4 mr-2" /> Share on WhatsApp
//                       </DropdownMenuItem>
//                       <DropdownMenuItem onClick={async () => {
//                         const url = `${window.location.origin}/product/${product.id}`;
//                         if (navigator.share) {
//                           try {
//                             await navigator.share({ title: product.name, text: `${product.name} — ₹${product.price.toLocaleString()}`, url });
//                           } catch {}
//                         } else {
//                           await navigator.clipboard.writeText(url);
//                           toast({ title: 'Link copied!', description: 'Product link copied to clipboard.' });
//                         }
//                       }}>
//                         <Share2 className="w-4 h-4 mr-2" /> {typeof navigator.share === 'function' ? 'Share via...' : 'Copy Link'}
//                       </DropdownMenuItem>
//                       <DropdownMenuItem onClick={async () => {
//                         await navigator.clipboard.writeText(`${window.location.origin}/product/${product.id}`);
//                         toast({ title: 'Link copied!', description: 'Product link copied to clipboard.' });
//                       }}>
//                         <Copy className="w-4 h-4 mr-2" /> Copy Link
//                       </DropdownMenuItem>
//                     </DropdownMenuContent>
//                   </DropdownMenu>
//                 </div>

//                 {/* Trust Badges */}
//                 <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
//                   <div className="text-center">
//                     <Truck className="w-6 h-6 mx-auto text-primary mb-2" />
//                     <p className="text-xs text-muted-foreground">Free Shipping Across India</p>
//                   </div>
//                   <div className="text-center">
//                     <Shield className="w-6 h-6 mx-auto text-primary mb-2" />
//                     <p className="text-xs text-muted-foreground">100% Authentic</p>
//                   </div>
//                 </div>

//                 {/* Shopify description sections, one collapsible row per heading */}
//                 <div className="mt-6">
//                   <ShopifyDescription part="details" html={product.descriptionHtml} status={commerce.descriptionStatus} />
//                 </div>

//                 {/* Authenticity Guarantee */}
//                 <AuthenticityBadge />
//                 <div className="mt-4"><PincodeChecker /></div>
//                 {product.category !== 'vastu-paintings' && <DeliveryPolicySummary />}

//                 <div className="mt-8">
//                   <FrequentlyBoughtTogether currentProduct={product} />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Customer Reviews */}
//         <section className="py-10 md:py-12 bg-muted/30">
//           <div className="container-custom">
//             <ProductReviews
//               productName={product.name}
//               productImages={product.images?.length ? product.images : [product.image]}
//             />
//           </div>
//         </section>

//         {/* Related Products */}
//         {relatedProducts.length > 0 && (
//           <section className="py-16">
//             <div className="container-custom">
//               <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-8 text-center">
//                 You May Also Like
//               </h2>
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
//                 {relatedProducts.map((product) => (
//                   <ProductCard key={product.id} product={product} />
//                 ))}
//               </div>
//             </div>
//           </section>
//         )}

//         {/* Recently Viewed */}
//         {recentlyViewed.length > 0 && (
//           <section className="py-16 bg-muted/30">
//             <div className="container-custom">
//               <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-8 text-center">
//                 Recently Viewed
//               </h2>
//               <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
//                 {recentlyViewed.map((p) => (
//                   <div key={p.id} className="flex-shrink-0 w-[260px] sm:w-[280px] snap-start">
//                     <ProductCard product={p} />
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </section>
//         )}
//       </main>

//       {/* Image Zoom Modal */}
//       <ImageZoom
//         images={product.images || [product.image]}
//         currentIndex={selectedImageIndex}
//         isOpen={zoomOpen}
//         onClose={() => setZoomOpen(false)}
//         productName={product.name}
//       />

//       {/* Add to Cart Animation */}
//       <AddToCartAnimation
//         show={showCartAnimation}
//         productName={product.name}
//         onComplete={handleCartAnimationComplete}
//       />

//       {/* Sticky Mobile Add to Cart */}
//       <StickyAddToCart
//         product={cartProduct}
//         onAddToCart={handleAddToCart}
//         onBuyNow={handleBuyNow}
//       />

//       <Footer beforeNewsletter={product.category === 'vastu-paintings' ? <VastuBottomSections /> : undefined} />
//     </div>
//   );
// };



import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Truck, Shield, Minus, Plus, ZoomIn, Share2, Copy, MessageCircle, ChevronDown, Ruler, Frame, Sparkles, CheckCircle2 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { VastuBottomSections } from '@/components/product/VastuPromo';
import ProductCard from '@/components/product/ProductCard';
import WatermarkImage from '@/components/product/WatermarkImage';
import ImageZoom from '@/components/product/ImageZoom';
import ProductReviews from '@/components/product/ProductReviews';
import StockWarning from '@/components/product/StockWarning';
import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether';
import MobileImageCarousel from '@/components/product/MobileImageCarousel';
import AddToCartAnimation from '@/components/cart/AddToCartAnimation';
import { useIsMobile } from '@/hooks/use-mobile';
import StickyAddToCart from '@/components/product/StickyAddToCart';
import PincodeChecker from '@/components/checkout/PincodeChecker';
import DeliveryPolicySummary from '@/components/product/DeliveryPolicySummary';
import { useExpressCheckout } from '@/hooks/useExpressCheckout';
import AuthenticityBadge from '@/components/product/AuthenticityBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getProductById, products, type PaintingFrameId, type Product } from '@/data/products';
import { getPaintingCartProduct } from '@/lib/painting-selection';
import { useCommerceProduct } from '@/hooks/useShopifyCommerce';
import { useShopifyProductContent } from '@/hooks/useShopifyProductContent';
import { isVerifiedContentMatch, htmlToPlainText } from '@/lib/product-content';
import { BenefitTags } from '@/components/product/ProductExtraContent';
import { buildExtraSections } from '@/components/product/buildExtraSections';
import ShopifyDescription from '@/components/product/ShopifyDescription';
import { findVariant } from '@/lib/shopify-storefront';
import { DEFAULT_PAINTING_FRAME, DEFAULT_PAINTING_SIZE_INDEX, paintingVariantFor, productPath, variantNumericId } from '@/lib/painting-default-variant';
import SEO from '@/components/SEO';
import { useCart } from '@/context/CartContext';
import { useRecentlyViewed } from '@/hooks/use-recently-viewed';
import { toast } from '@/hooks/use-toast';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, isInCart } = useCart();
  const express = useExpressCheckout();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showCartAnimation, setShowCartAnimation] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const isMobile = useIsMobile();
  const recentlyViewed = useRecentlyViewed(id);

  // Reset state when product ID changes (navigation to different product)
  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const editorialProduct = id ? getProductById(id) : undefined;
  // The URL selects the exact card variant; without it, the shared resolver picks the lowest available price.
  const commerce = useCommerceProduct(
    editorialProduct ?? ({ id: '', name: '', category: '', price: 0, image: '', rating: 0, reviews: 0, description: '', benefits: [], specifications: {}, inStock: false } as Product),
    undefined,
    searchParams.get('variant'),
  );
  const sizeIndex = commerce.selection?.sizeIndex ?? DEFAULT_PAINTING_SIZE_INDEX;
  const frameId: PaintingFrameId = commerce.selection?.frameId ?? DEFAULT_PAINTING_FRAME;
  const editorialFrame = editorialProduct?.frameOptions?.find(f => f.id === frameId);
  const product = editorialProduct ? commerce.product : undefined;
  const variantAt = (size: number, frame: PaintingFrameId) => editorialProduct ? paintingVariantFor(editorialProduct, commerce.shopifyProduct, size, frame) : undefined;
  const selectVariant = (size: number, frame: PaintingFrameId) => {
    const variant = variantAt(size, frame);
    if (!variant) return;
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      next.set('variant', variantNumericId(variant.id));
      return next;
    }, { replace: true });
  };

  // Description and content metafields are read live from the same Shopify product that supplies this page's price and stock,
  // and extra content only for an exact mapping. Shopify edits therefore appear without any code change.
  const verifiedShopify = editorialProduct && commerce.shopifyProduct && isVerifiedContentMatch(editorialProduct.name, commerce.shopifyProduct) ? commerce.shopifyProduct : undefined;
  const liveContent = useShopifyProductContent(verifiedShopify?.id).data ?? undefined;
  const descriptionHtml = liveContent ? liveContent.descriptionHtml : product?.descriptionHtml;
  const descriptionText = liveContent ? htmlToPlainText(liveContent.descriptionHtml) : product?.description;
  const extraSections = buildExtraSections(liveContent);
  const shopifyPriceFor = (size?: string, frame?: string) => {
    const v = commerce.shopifyProduct && size && frame ? findVariant(commerce.shopifyProduct, { size, frame }) : undefined;
    if (!commerce.shopifyProduct && !commerce.isError && product?.commerceLoading) return '…';
    return v ? `₹${Number(v.price.amount).toLocaleString('en-IN')}${v.availableForSale ? '' : ' (sold out)'}` : 'Unavailable';
  };

  const handleCartAnimationComplete = useCallback(() => {
    setShowCartAnimation(false);
  }, []);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-display font-bold mb-4">Product Not Found</h1>
            <Button asChild>
              <Link to="/shop">Back to Shop</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const sizeOptions = product.sizeOptions;
  const frameOptions = product.frameOptions;
  const isPainting = !!sizeOptions?.length;
  const priceLoading = isPainting && !!product.commerceLoading;
  const paintingUnavailable = isPainting && !priceLoading && !product.inStock;
  const selectedSize = sizeOptions?.[sizeIndex];
  const unitPrice = product.price;
  const selectedFrameName = frameOptions?.find(f => f.id === frameId)?.name;

  // Each size + frame combination is a distinct cart line item
  const cartProduct = sizeOptions ? { ...getPaintingCartProduct(product, sizeIndex, frameId), price: product.price, shopifyVariantId: product.shopifyVariantId, inStock: product.inStock } : product;

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const shareUrl = `${window.location.origin}${productPath(product.id, isPainting ? commerce.variant : undefined)}`;

  const handleAddToCart = async () => {
    if (await addItem(cartProduct, quantity)) setShowCartAnimation(true);
  };

  const handleBuyNow = async () => {
    if (isInCart(cartProduct.id) || await addItem(cartProduct, quantity)) await express.checkout();
  };

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(descriptionText ? { description: descriptionText } : {}),
    image: product.images?.[0] || product.image,
    brand: { '@type': 'Brand', name: 'Ankshaastra' },
    offers: {
      '@type': 'Offer',
      price: unitPrice,
      priceCurrency: product.currency ?? 'INR',
      // No availability is claimed while Shopify could not be reached.
      ...(commerce.isError ? {} : { availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' }),
      seller: { '@type': 'Organization', name: 'Ankshaastra' },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating.toFixed(1),
      reviewCount: product.reviews,
    },
  };

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Shop', url: '/shop' },
    { name: product.category.charAt(0).toUpperCase() + product.category.slice(1), url: `/shop/${product.category}` },
    { name: product.name, url: `/product/${product.id}` },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${isPainting ? 'atelier-theme' : ''}`}>
      <SEO
        title={`${product.name} — Buy Online`}
        description={descriptionText ? descriptionText.slice(0, 155) : `Buy ${product.name} online from Ankshaastra.`}
        canonical={`/product/${product.id}`}
        ogType="product"
        jsonLd={productJsonLd}
        breadcrumbs={breadcrumbs}
      />
      <Header />
      <main className="flex-1">
        {/* Breadcrumb */}
        {!isPainting && <div className="bg-muted/30 py-4">
          <div className="container-custom">
            <nav className="text-sm text-muted-foreground">
              <Link to="/" className="hover:text-primary">Home</Link>
              <span className="mx-2">/</span>
              <Link to="/shop" className="hover:text-primary">Shop</Link>
              <span className="mx-2">/</span>
              <Link to={`/shop/${product.category}`} className="hover:text-primary capitalize">{product.category}</Link>
              <span className="mx-2">/</span>
              <span className="text-foreground">{product.name}</span>
            </nav>
          </div>
        </div>}

        {/* Product Details */}
        <section className="py-8 md:py-12">
          <div className="container-custom">
            <div className={isPainting ? "mx-auto grid max-w-3xl grid-cols-1 gap-6" : "grid lg:grid-cols-2 gap-6 lg:gap-12"}>
              {/* Product Images */}
              <div className={isPainting ? "artwork-gallery min-w-0 space-y-3 self-start" : "space-y-3"}>
                {isPainting && <header>
                <p className="text-sm text-primary uppercase tracking-wider font-medium mb-2">
                  {product.category}
                </p>
                <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                  {product.name}
                </h1>

                </header>}
                {/* Mobile: Swipe Carousel | Desktop: Static Image */}
                {isMobile && product.images && product.images.length > 1 ? (
                  <MobileImageCarousel
                    images={product.images}
                    productName={product.name}
                    discount={discount}
                    bestSeller={product.bestSeller}
                    onImageClick={() => setZoomOpen(true)}
                    selectedIndex={selectedImageIndex}
                    onSelect={setSelectedImageIndex}
                  />
                ) : (
                  <>
                    {/* Main Image */}
                    <div
                      className={`relative aspect-square max-h-[70vh] md:max-h-none overflow-hidden bg-muted mx-auto w-full max-w-md md:max-w-none cursor-pointer group/zoom ${isPainting ? "rounded-none" : "rounded-xl md:rounded-2xl"}`}
                      onClick={() => setZoomOpen(true)}
                    >
                      <WatermarkImage
                        src={product.images?.[selectedImageIndex] || product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-foreground/0 group-hover/zoom:bg-foreground/10 transition-colors flex items-center justify-center">
                        <ZoomIn className="w-8 h-8 text-primary-foreground opacity-0 group-hover/zoom:opacity-80 transition-opacity" />
                      </div>
                      {!product.sizeOptions?.length && discount > 0 && (
                        <Badge className="absolute top-2 left-2 md:top-4 md:left-4 text-xs md:text-sm bg-destructive text-destructive-foreground">
                          -{discount}% OFF
                        </Badge>
                      )}
                      {product.bestSeller && (
                        <Badge className="absolute top-2 right-2 md:top-4 md:right-4 text-xs md:text-sm bg-primary text-primary-foreground">
                          Best Seller
                        </Badge>
                      )}
                    </div>
                    
                  </>
                )}
                    {/* Thumbnail Gallery */}
                    {(!isMobile || isPainting) && product.images && product.images.length > 1 && (
                      <div role="group" aria-label="Artwork images" className="flex gap-2 md:gap-3 overflow-x-auto pb-2 px-1 justify-start snap-x snap-mandatory">
                        {product.images.map((img, index) => (
                          <button
                            key={index}
                            aria-label={`View image ${index + 1}`}
                            aria-pressed={selectedImageIndex === index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`snap-start flex-shrink-0 w-14 h-14 md:w-20 md:h-20 rounded-md md:rounded-lg overflow-hidden border-2 transition-all ${
                              selectedImageIndex === index
                                ? 'border-primary ring-2 ring-primary/20'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <img
                              src={img}
                              alt={`${product.name} view ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
              </div>

              {/* Product Info */}
              <div className={isPainting ? "artwork-info" : undefined}>
                {!isPainting && <>
                <p className="text-sm text-primary uppercase tracking-wider font-medium mb-2">
                  {product.category}
                </p>
                <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                  {product.name}
                </h1>

                </>}

                {!isPainting && <>
                {/* Rating */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(product.rating)
                            ? 'text-gold fill-gold'
                            : 'text-muted-foreground'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-muted-foreground">
                    {product.rating.toFixed(1)} ({product.reviews} reviews)
                  </span>
                </div>

                </>}

                {/* Price */}
                <div className="flex items-center gap-4 mb-6">
                  {priceLoading ? (
                    <span role="status" aria-label="Loading price" className="block h-10 w-32 rounded bg-muted animate-pulse" />
                  ) : paintingUnavailable ? (
                    <span className="text-2xl font-semibold text-muted-foreground">Unavailable</span>
                  ) : (
                    <>
                      <span className="text-4xl font-bold text-primary">
                        ₹{unitPrice.toLocaleString('en-IN')}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xl text-muted-foreground line-through">
                          ₹{product.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                      {discount > 0 && (
                        <Badge variant="secondary" className="text-sage">
                          You save ₹{(product.originalPrice! - product.price).toLocaleString('en-IN')}
                        </Badge>
                      )}
                    </>
                  )}
                </div>

                {/* Description */}
                <ShopifyDescription html={descriptionHtml} status={commerce.descriptionStatus} />
                <BenefitTags content={liveContent} />
                {isPainting && <>
                {/* Rating */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(product.rating)
                            ? 'text-gold fill-gold'
                            : 'text-muted-foreground'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-muted-foreground">
                    {product.rating.toFixed(1)} ({product.reviews} reviews)
                  </span>
                </div>

                </>}

                {/* Stock Status */}
                <div className="mb-6">
                  {commerce.isError ? (
                    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-destructive/10 px-3 py-2">
                      <span className="text-sm font-medium text-destructive">We couldn't load live price and availability right now.</span>
                      <Button type="button" size="sm" variant="outline" onClick={commerce.retry}>Retry</Button>
                    </div>
                  ) : (
                    <StockWarning stock={undefined} inStock={product.inStock} />
                  )}
                </div>

                {/* Size & Frame Selection (Vastu Paintings) */}
                {sizeOptions && frameOptions && (
                  <section aria-label="Customize your painting" className="atelier-selection relative mb-6 overflow-hidden rounded-[1.25rem] border border-primary/20 bg-card shadow-soft">
                    <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-accent/10 blur-2xl" aria-hidden="true" />
                    <div className="atelier-selection-heading relative flex items-center gap-3 border-b border-primary/10 bg-gradient-to-br from-primary/15 via-primary/5 to-accent/10 px-4 py-4 sm:px-5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
                        <Frame className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="font-display text-lg font-semibold text-foreground">Size & framing</h2>
                          <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">Choose your size and frame finish</p>
                      </div>
                    </div>

                    <div className="relative space-y-5 p-4 sm:p-5">
                      <div>
                        <label htmlFor="painting-size" className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Ruler className="h-4 w-4" aria-hidden="true" />
                          </span>
                          Select Size <span className="font-normal text-muted-foreground">(inches)</span>
                          <span className="ml-auto text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Step 1</span>
                        </label>
                        <div className="relative">
                          <select
                            id="painting-size"
                            value={sizeIndex}
                            disabled={priceLoading}
                            onChange={(event) => selectVariant(Number(event.target.value), frameId)}
                            className="min-h-12 w-full appearance-none rounded-xl border border-primary/25 bg-background py-3 pl-4 pr-11 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25 sm:text-base"
                          >
                            {sizeOptions.map((size, i) => (
                              <option key={size.label} value={i} disabled={!variantAt(i, frameId)}>
                                {size.label.replace(' inch', '')} — {shopifyPriceFor(size.label, editorialFrame?.name)}
                              </option>
                            ))}
                          </select>
                          <span className="pointer-events-none absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-primary/10">
                            <ChevronDown className="h-4 w-4 text-primary" aria-hidden="true" />
                          </span>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="painting-framing" className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Frame className="h-4 w-4" aria-hidden="true" />
                          </span>
                          Select Framing
                          <span className="ml-auto text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Step 2</span>
                        </label>
                        <div className="relative">
                          <select
                            id="painting-framing"
                            value={frameId}
                            disabled={priceLoading}
                            onChange={(event) => selectVariant(sizeIndex, event.target.value as PaintingFrameId)}
                            aria-describedby="painting-framing-description"
                            className="min-h-12 w-full appearance-none rounded-xl border border-primary/25 bg-background py-3 pl-4 pr-11 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25 sm:text-base"
                          >
                            {frameOptions.map((frame) => (
                              <option key={frame.id} value={frame.id} disabled={!variantAt(sizeIndex, frame.id)}>
                                {frame.id === 'gallery-wrap' ? 'Gallery Wrap' : frame.name} — {shopifyPriceFor(selectedSize?.label, frame.name)}
                              </option>
                            ))}
                          </select>
                          <span className="pointer-events-none absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-primary/10">
                            <ChevronDown className="h-4 w-4 text-primary" aria-hidden="true" />
                          </span>
                        </div>
                        <p id="painting-framing-description" className="mt-2.5 flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                          <Frame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                          <span>{frameOptions.find(frame => frame.id === frameId)?.description}</span>
                        </p>
                      </div>
                    </div>

                    <div aria-live="polite" aria-atomic="true" className="relative flex items-center justify-between gap-3 overflow-hidden border-t border-primary/10 bg-secondary px-4 py-4 text-secondary-foreground sm:px-5">
                      <div className="pointer-events-none absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-primary/20 blur-2xl" aria-hidden="true" />
                      <div className="relative flex min-w-0 items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-secondary-foreground/80" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary-foreground/70">Your selection</p>
                          <p className="mt-1 text-xs font-medium leading-relaxed sm:text-sm">{selectedSize?.label.replace(' inch', '″')} · {selectedFrameName?.replace(' (Pinecone Wood)', '')}</p>
                        </div>
                      </div>
                      <span className="relative shrink-0 font-display text-xl font-bold sm:text-2xl">{priceLoading ? '…' : product.inStock ? `₹${unitPrice.toLocaleString('en-IN')}` : 'Unavailable'}</span>
                    </div>
                  </section>
                )}

                {/* Quantity Selector */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="font-medium">Quantity:</span>
                  <div className="flex items-center border border-border rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 hover:bg-muted transition-colors"
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-3 hover:bg-muted transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  <Button size="lg" className="flex-1 min-h-12 text-base" onClick={handleBuyNow} disabled={!product.inStock}>Buy Now</Button>
                  <Button size="icon" variant="outline" className="w-12 h-12 shrink-0 border-primary/40 text-primary" aria-label={isInCart(cartProduct.id) ? 'In Cart' : 'Add to Cart'} title={isInCart(cartProduct.id) ? 'In Cart' : 'Add to Cart'} onClick={handleAddToCart} disabled={!product.inStock || isInCart(cartProduct.id)}><ShoppingCart className="w-5 h-5" /></Button>
                  <Button size="icon" variant="outline" className="w-12 h-12" aria-label="Save to wishlist"><Heart className="w-5 h-5" /></Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="lg" variant="outline" className="px-4">
                        <Share2 className="w-5 h-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => {
                        const text = `Check out ${product.name} — ₹${product.price.toLocaleString()} on Ankshaastra!\n${shareUrl}`;
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                      }}>
                        <MessageCircle className="w-4 h-4 mr-2" /> Share on WhatsApp
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={async () => {
                        if (navigator.share) {
                          try {
                            await navigator.share({ title: product.name, text: `${product.name} — ₹${product.price.toLocaleString()}`, url: shareUrl });
                          } catch {}
                        } else {
                          await navigator.clipboard.writeText(shareUrl);
                          toast({ title: 'Link copied!', description: 'Product link copied to clipboard.' });
                        }
                      }}>
                        <Share2 className="w-4 h-4 mr-2" /> {typeof navigator.share === 'function' ? 'Share via...' : 'Copy Link'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={async () => {
                        await navigator.clipboard.writeText(shareUrl);
                        toast({ title: 'Link copied!', description: 'Product link copied to clipboard.' });
                      }}>
                        <Copy className="w-4 h-4 mr-2" /> Copy Link
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Trust Badges */}
                {isPainting ? (
                  <ul aria-label="Shopping assurances" className="grid grid-cols-4 gap-1 border-y border-border py-4">
                    {[{ icon: Truck, label: 'Free Shipping' }, { icon: Shield, label: '100% Authentic' }, { icon: Frame, label: 'Handmade' }, { icon: CheckCircle2, label: 'Secure Checkout' }].map(({ icon: Icon, label }) => (
                      <li key={label} className="min-w-0 text-center">
                        <Icon aria-hidden="true" className="mx-auto mb-2 h-5 w-5 text-primary" />
                        <span className="block text-[10px] leading-tight text-muted-foreground sm:text-xs">{label}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="text-center">
                    <Truck className="w-6 h-6 mx-auto text-primary mb-2" />
                    <p className="text-xs text-muted-foreground">Free Shipping Across India</p>
                  </div>
                  <div className="text-center">
                    <Shield className="w-6 h-6 mx-auto text-primary mb-2" />
                    <p className="text-xs text-muted-foreground">100% Authentic</p>
                  </div>
                </div>
                )}

                {/* Shopify description sections, one collapsible row per heading */}
                <div className="mt-6">
                  <ShopifyDescription part="details" html={descriptionHtml} status={commerce.descriptionStatus} extraSections={extraSections} />
                </div>

                {/* Authenticity Guarantee */}
                {!isPainting && <AuthenticityBadge />}
                <div className="mt-4"><PincodeChecker /></div>
                {product.category !== 'vastu-paintings' && <DeliveryPolicySummary />}

                {!isPainting && <div className="mt-8">
                  <FrequentlyBoughtTogether currentProduct={product} />
                </div>}
              </div>
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="py-10 md:py-12 bg-muted/30">
          <div className="container-custom">
            <ProductReviews
              productName={product.name}
              productImages={product.images?.length ? product.images : [product.image]}
            />
          </div>
        </section>

        {/* Related Products */}
        {!isPainting && relatedProducts.length > 0 && (
          <section className="py-16">
            <div className="container-custom">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-8 text-center">
                You May Also Like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="py-16 bg-muted/30">
            <div className="container-custom">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-8 text-center">
                {isPainting ? 'You May Also Like' : 'Recently Viewed'}
              </h2>
              <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
                {recentlyViewed.map((p) => (
                  <div key={p.id} className="flex-shrink-0 w-[260px] sm:w-[280px] snap-start">
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Image Zoom Modal */}
      <ImageZoom
        images={product.images || [product.image]}
        currentIndex={selectedImageIndex}
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        productName={product.name}
      />

      {/* Add to Cart Animation */}
      <AddToCartAnimation
        show={showCartAnimation}
        productName={product.name}
        onComplete={handleCartAnimationComplete}
      />

      {/* Sticky Mobile Add to Cart */}
      <StickyAddToCart
        product={cartProduct}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        showCartLabel={isPainting}
      />

      <Footer beforeNewsletter={product.category === 'vastu-paintings' ? <VastuBottomSections /> : undefined} />
    </div>
  );
};

export default ProductDetail;
