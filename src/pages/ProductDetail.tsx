// import React, { useState, useEffect, useCallback } from 'react';
// import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
// import { ShoppingCart, Heart, Truck, Shield, Minus, Plus, ZoomIn, Share2, Copy, MessageCircle, Frame, CheckCircle2 } from 'lucide-react';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';
// import { VastuBottomSections } from '@/components/product/VastuPromo';
// import ProductCard from '@/components/product/ProductCard';
// import WatermarkImage from '@/components/product/WatermarkImage';
// import ImageZoom from '@/components/product/ImageZoom';
// import StockWarning from '@/components/product/StockWarning';
// import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether';
// import MobileImageCarousel from '@/components/product/MobileImageCarousel';
// import AddToCartAnimation from '@/components/cart/AddToCartAnimation';
// import { useIsMobile } from '@/hooks/use-mobile';
// import StickyAddToCart from '@/components/product/StickyAddToCart';
// import { useExpressCheckout } from '@/hooks/useExpressCheckout';
// import AuthenticityBadge from '@/components/product/AuthenticityBadge';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { getProductById, type PaintingFrameId, type Product } from '@/data/products';
// import { getPaintingCartProduct } from '@/lib/painting-selection';
// import { useCommerceProduct } from '@/hooks/useShopifyCommerce';
// import { useShopifyProductContent } from '@/hooks/useShopifyProductContent';
// import { isVerifiedContentMatch, htmlToPlainText } from '@/lib/product-content';
// import { BenefitTags } from '@/components/product/ProductExtraContent';
// import { buildExtraSections } from '@/components/product/buildExtraSections';
// import ShopifyDescription from '@/components/product/ShopifyDescription';
// import { useListedProducts } from '@/hooks/useListedProducts';
// import { Skeleton } from '@/components/ui/skeleton';
// import type { ShopifyVariant } from '@/lib/shopify-storefront';
// import { DEFAULT_PAINTING_FRAME, DEFAULT_PAINTING_SIZE_INDEX, listedPaintingOptions, paintingVariantFor, productPath, variantForSize, variantNumericId } from '@/lib/painting-default-variant';
// import SEO from '@/components/SEO';
// import { useCart } from '@/context/CartContext';
// import { useRecentlyViewed } from '@/hooks/use-recently-viewed';
// import { toast } from '@/hooks/use-toast';

// const ProductDetail: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const { addItem, isInCart } = useCart();
//   const express = useExpressCheckout();
//   const [quantity, setQuantity] = useState(1);
//   const [selectedImageIndex, setSelectedImageIndex] = useState(0);
//   const [zoomOpen, setZoomOpen] = useState(false);
//   const [showCartAnimation, setShowCartAnimation] = useState(false);
//   const [searchParams, setSearchParams] = useSearchParams();
//   const isMobile = useIsMobile();
//   const { products, status: listingStatus, isListed } = useListedProducts();
//   const recentlyViewed = useRecentlyViewed(id);

//   // Reset state when product ID changes (navigation to different product)
//   useEffect(() => {
//     setSelectedImageIndex(0);
//     setQuantity(1);
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   }, [id]);

//   const editorialProduct = id ? getProductById(id) : undefined;
//   // The URL selects the exact card variant; without it, the shared resolver picks the lowest available price.
//   const commerce = useCommerceProduct(
//     editorialProduct ?? ({ id: '', name: '', category: '', price: 0, image: '', rating: 0, reviews: 0, description: '', benefits: [], specifications: {}, inStock: false } as Product),
//     undefined,
//     searchParams.get('variant'),
//   );
//   const sizeIndex = commerce.selection?.sizeIndex ?? DEFAULT_PAINTING_SIZE_INDEX;
//   const frameId: PaintingFrameId = commerce.selection?.frameId ?? DEFAULT_PAINTING_FRAME;
//   const product = editorialProduct ? commerce.product : undefined;
//   const variantAt = (size: number, frame: PaintingFrameId) => editorialProduct ? paintingVariantFor(editorialProduct, commerce.shopifyProduct, size, frame) : undefined;
//   const variantOfSize = (size: number) => editorialProduct ? variantForSize(editorialProduct, commerce.shopifyProduct, size, frameId) : undefined;
//   const selectVariant = (variant?: ShopifyVariant) => {
//     if (!variant) return;
//     setSearchParams(previous => {
//       const next = new URLSearchParams(previous);
//       next.set('variant', variantNumericId(variant.id));
//       return next;
//     }, { replace: true });
//   };

//   // Description and content metafields are read live from the same Shopify product that supplies this page's price and stock,
//   // and extra content only for an exact mapping. Shopify edits therefore appear without any code change.
//   const verifiedShopify = editorialProduct && commerce.shopifyProduct && isVerifiedContentMatch(editorialProduct.name, commerce.shopifyProduct) ? commerce.shopifyProduct : undefined;
//   const liveContent = useShopifyProductContent(verifiedShopify?.id).data ?? undefined;
//   const descriptionHtml = liveContent ? liveContent.descriptionHtml : product?.descriptionHtml;
//   const descriptionText = liveContent ? htmlToPlainText(liveContent.descriptionHtml) : product?.description;
//   const extraSections = buildExtraSections(liveContent);
//   const priceLabel = (v?: ShopifyVariant) => {
//     return v ? `₹${Number(v.price.amount).toLocaleString('en-IN')}${v.availableForSale ? '' : ' (sold out)'}` : 'Unavailable';
//   };

//   const handleCartAnimationComplete = useCallback(() => {
//     setShowCartAnimation(false);
//   }, []);

//   if (editorialProduct && listingStatus === 'loading') {
//     return (
//       <div className="min-h-screen flex flex-col">
//         <Header />
//         <main className="flex-1 container-custom py-2 md:py-12">
//           <div role="status" aria-label="Loading product" className="mx-auto max-w-3xl space-y-4">
//             <Skeleton className="aspect-square w-full rounded-none" />
//             <Skeleton className="h-8 w-3/4" />
//             <Skeleton className="h-10 w-32" />
//             <Skeleton className="h-24 w-full" />
//           </div>
//         </main>
//         <Footer />
//       </div>
//     );
//   }

//   // Unknown products, and ones Shopify no longer lists, get the same page.
//   if (!product || !isListed(product.id)) {
//     return (
//       <div className="min-h-screen flex flex-col">
//         <Header />
//         <main className="flex-1 flex items-center justify-center">
//           <div className="text-center">
//             <h1 className="text-2xl font-display font-bold mb-3">Product not available</h1>
//             <p className="mb-6 text-muted-foreground">This product is no longer in our collection.</p>
//             <Button asChild>
//               <Link to="/shop">Go to Shop</Link>
//             </Button>
//           </div>
//         </main>
//         <Footer />
//       </div>
//     );
//   }

//   const sizeOptions = product.sizeOptions;
//   const frameOptions = product.frameOptions;
//   const offered = listedPaintingOptions(product, commerce.shopifyProduct, sizeIndex);
//   const isPainting = !!sizeOptions?.length;
//   const priceLoading = isPainting && !!product.commerceLoading;
//   const paintingUnavailable = isPainting && !priceLoading && !product.inStock;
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
//   const shareUrl = `${window.location.origin}${productPath(product.id, isPainting ? commerce.variant : undefined)}`;

//   const handleAddToCart = async () => {
//     if (await addItem(cartProduct, quantity)) setShowCartAnimation(true);
//   };

//   const handleBuyNow = async () => {
//     if (isInCart(cartProduct.id) || await addItem(cartProduct, quantity)) await express.checkout();
//   };

//   const productJsonLd = {
//     '@context': 'https://schema.org',
//     '@type': 'Product',
//     name: product.name,
//     ...(descriptionText ? { description: descriptionText } : {}),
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
//   };

//   const breadcrumbs = [
//     { name: 'Home', url: '/' },
//     { name: 'Shop', url: '/shop' },
//     { name: product.category.charAt(0).toUpperCase() + product.category.slice(1), url: `/shop/${product.category}` },
//     { name: product.name, url: `/product/${product.id}` },
//   ];

//   return (
//     <div className={`min-h-screen flex flex-col ${isPainting ? 'atelier-theme' : ''}`}>
//       <SEO
//         title={`${product.name} — Buy Online`}
//         description={descriptionText ? descriptionText.slice(0, 155) : `Buy ${product.name} online from Ankshaastra.`}
//         canonical={`/product/${product.id}`}
//         ogType="product"
//         jsonLd={productJsonLd}
//         breadcrumbs={breadcrumbs}
//       />
//       <Header />
//       <main className="flex-1">
//         {/* Breadcrumb */}
//         {!isPainting && <div className="bg-muted/30 py-4">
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
//         </div>}

//         {/* Product Details */}
//         <section className={isPainting ? "py-2 md:py-12" : "py-8 md:py-12"}>
//           <div className="container-custom">
//             <div className={isPainting ? "mx-auto grid max-w-3xl grid-cols-1 gap-6" : "grid lg:grid-cols-2 gap-6 lg:gap-12"}>
//               {/* Product Images */}
//               <div className={isPainting ? "artwork-gallery min-w-0 space-y-3 self-start" : "space-y-3"}>
//                 {/* Mobile: Swipe Carousel | Desktop: Static Image */}
//                 {isMobile && product.images && product.images.length > 1 ? (
//                   <MobileImageCarousel
//                     images={product.images}
//                     productName={product.name}
//                     discount={discount}
//                     bestSeller={product.bestSeller}
//                     sharp={isPainting}
//                     onImageClick={() => setZoomOpen(true)}
//                     selectedIndex={selectedImageIndex}
//                     onSelect={setSelectedImageIndex}
//                   />
//                 ) : (
//                   <>
//                     {/* Main Image */}
//                     <div
//                       className={`relative aspect-square max-h-[70vh] md:max-h-none overflow-hidden bg-muted mx-auto w-full max-w-md md:max-w-none cursor-pointer group/zoom ${isPainting ? "rounded-none" : "rounded-xl md:rounded-2xl"}`}
//                       onClick={() => setZoomOpen(true)}
//                     >
//                       <WatermarkImage
//                         src={product.images?.[selectedImageIndex] || product.image}
//                         alt={product.name}
//                         className="w-full h-full object-cover"
//                       />
//                       <div className="absolute inset-0 bg-foreground/0 group-hover/zoom:bg-foreground/10 transition-colors flex items-center justify-center">
//                         <ZoomIn className="w-8 h-8 text-primary-foreground opacity-0 group-hover/zoom:opacity-80 transition-opacity" />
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
                    
//                   </>
//                 )}
//                     {/* Thumbnail Gallery */}
//                     {(!isMobile || isPainting) && product.images && product.images.length > 1 && (
//                       <div role="group" aria-label="Artwork images" className={isPainting ? "flex gap-1 md:gap-3 overflow-x-auto pb-2 justify-start snap-x snap-mandatory" : "flex gap-2 md:gap-3 overflow-x-auto pb-2 px-1 justify-start snap-x snap-mandatory"}>
//                         {product.images.map((img, index) => (
//                           <button
//                             key={index}
//                             aria-label={`View image ${index + 1}`}
//                             aria-pressed={selectedImageIndex === index}
//                             onClick={() => setSelectedImageIndex(index)}
//                             className={`snap-start flex-shrink-0 ${isPainting ? "w-[calc((100%_-_0.75rem)/4)] aspect-square md:w-20 md:h-20 rounded-none" : "w-14 h-14 md:w-20 md:h-20 rounded-md md:rounded-lg"} overflow-hidden border-2 transition-all ${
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
//               </div>

//               {/* Product Info */}
//               <div className={isPainting ? "artwork-info" : undefined}>
//                 {isPainting && <h1 className="mb-4 line-clamp-2 font-display text-2xl leading-tight text-foreground md:text-4xl">{product.name}</h1>}
//                 {!isPainting && <>
//                 <p className="text-sm text-primary uppercase tracking-wider font-medium mb-2">
//                   {product.category}
//                 </p>
//                 <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
//                   {product.name}
//                 </h1>

//                 </>}



//                 {/* Price */}
//                 <div className="flex items-center gap-4 mb-6">
//                   {priceLoading ? (
//                     <span role="status" aria-label="Loading price" className="block h-10 w-32 rounded bg-muted animate-pulse" />
//                   ) : paintingUnavailable ? (
//                     <span className="text-2xl font-semibold text-muted-foreground">{product.shopifyMatched ? 'Out of stock' : 'Unavailable'}</span>
//                   ) : (
//                     <>
//                       <span className="text-4xl font-bold text-primary">
//                         ₹{unitPrice.toLocaleString('en-IN')}
//                       </span>
//                       {product.originalPrice && (
//                         <span className="text-xl text-muted-foreground line-through">
//                           ₹{product.originalPrice.toLocaleString('en-IN')}
//                         </span>
//                       )}
//                       {discount > 0 && (
//                         <Badge variant="secondary" className="text-sage">
//                           You save ₹{(product.originalPrice! - product.price).toLocaleString('en-IN')}
//                         </Badge>
//                       )}
//                     </>
//                   )}
//                 </div>

//                 {/* Description */}
//                 <ShopifyDescription html={descriptionHtml} status={commerce.descriptionStatus} />
//                 <BenefitTags content={liveContent} />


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
//                 {sizeOptions && frameOptions && offered.sizes.length > 0 && (
//                   <section aria-label="Customize your painting" className="atelier-selection mb-6 border border-border bg-card">
//                     <div className="border-b border-border px-4 py-4 sm:px-5">
//                       <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Made for your space</p>
//                       <h2 className="font-display text-xl text-foreground">Size & framing</h2>
//                     </div>
//                     <div className="space-y-5 p-4 sm:p-5">
//                       <div>
//                         <label htmlFor="painting-size" className="mb-2 block text-sm font-semibold">Select size <span className="font-normal text-muted-foreground">(inches)</span></label>
//                         <select
//                           id="painting-size"
//                           value={sizeIndex}
//                           disabled={priceLoading}
//                           onChange={(event) => selectVariant(variantOfSize(Number(event.target.value)))}
//                           className="min-h-12 w-full min-w-0 rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/25"
//                         >
//                           {offered.sizes.map(({ size, index: i }) => (
//                             <option key={size.label} value={i} disabled={!variantOfSize(i)}>
//                               {size.label.replace(' inch', '')} — {priceLabel(variantOfSize(i))}
//                             </option>
//                           ))}
//                         </select>
//                       </div>
//                       <div>
//                         <label htmlFor="painting-framing" className="mb-2 block text-sm font-semibold">Select framing</label>
//                         <select
//                           id="painting-framing"
//                           value={frameId}
//                           disabled={priceLoading}
//                           onChange={(event) => selectVariant(variantAt(sizeIndex, event.target.value as PaintingFrameId))}
//                           aria-describedby="painting-framing-description"
//                           className="min-h-12 w-full min-w-0 rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/25"
//                         >
//                           {offered.frames.map((frame) => (
//                             <option key={frame.id} value={frame.id} disabled={!variantAt(sizeIndex, frame.id)}>
//                               {frame.id === 'gallery-wrap' ? 'Gallery Wrap' : frame.name} — {priceLabel(variantAt(sizeIndex, frame.id))}
//                             </option>
//                           ))}
//                         </select>
//                         <p id="painting-framing-description" className="mt-2 text-xs leading-relaxed text-muted-foreground">{frameOptions.find(frame => frame.id === frameId)?.description}</p>
//                       </div>
//                     </div>
//                     <div aria-live="polite" aria-atomic="true" className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background px-4 py-4 sm:px-5">
//                       <div className="min-w-0 flex-1">
//                         <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your selection</p>
//                         <p className="mt-1 text-xs leading-relaxed">{selectedSize?.label.replace(' inch', '″')} · {selectedFrameName?.replace(' (Pinecone Wood)', '')}</p>
//                       </div>
//                       <span className="font-display text-xl text-primary">{priceLoading ? '…' : product.inStock ? `₹${unitPrice.toLocaleString('en-IN')}` : product.shopifyMatched ? 'Out of stock' : 'Unavailable'}</span>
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
//                   {!isPainting && <DropdownMenu>
//                     <DropdownMenuTrigger asChild>
//                       <Button size="lg" variant="outline" className="px-4">
//                         <Share2 className="w-5 h-5" />
//                       </Button>
//                     </DropdownMenuTrigger>
//                     <DropdownMenuContent align="end" className="w-48">
//                       <DropdownMenuItem onClick={() => {
//                         const text = `Check out ${product.name} — ₹${product.price.toLocaleString()} on Ankshaastra!\n${shareUrl}`;
//                         window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
//                       }}>
//                         <MessageCircle className="w-4 h-4 mr-2" /> Share on WhatsApp
//                       </DropdownMenuItem>
//                       <DropdownMenuItem onClick={async () => {
//                         if (navigator.share) {
//                           try {
//                             await navigator.share({ title: product.name, text: `${product.name} — ₹${product.price.toLocaleString()}`, url: shareUrl });
//                           } catch {}
//                         } else {
//                           await navigator.clipboard.writeText(shareUrl);
//                           toast({ title: 'Link copied!', description: 'Product link copied to clipboard.' });
//                         }
//                       }}>
//                         <Share2 className="w-4 h-4 mr-2" /> {typeof navigator.share === 'function' ? 'Share via...' : 'Copy Link'}
//                       </DropdownMenuItem>
//                       <DropdownMenuItem onClick={async () => {
//                         await navigator.clipboard.writeText(shareUrl);
//                         toast({ title: 'Link copied!', description: 'Product link copied to clipboard.' });
//                       }}>
//                         <Copy className="w-4 h-4 mr-2" /> Copy Link
//                       </DropdownMenuItem>
//                     </DropdownMenuContent>
//                   </DropdownMenu>}
//                 </div>

//                 {/* Trust Badges */}
//                 {isPainting ? (
//                   <ul aria-label="Shopping assurances" className="grid grid-cols-4 gap-1 border-y border-border py-4">
//                     {[{ icon: Truck, label: 'Free Shipping' }, { icon: Shield, label: '100% Authentic' }, { icon: Frame, label: 'Handmade' }, { icon: CheckCircle2, label: 'Secure Checkout' }].map(({ icon: Icon, label }) => (
//                       <li key={label} className="min-w-0 text-center">
//                         <Icon aria-hidden="true" className="mx-auto mb-2 h-5 w-5 text-primary" />
//                         <span className="block text-[10px] leading-tight text-muted-foreground sm:text-xs">{label}</span>
//                       </li>
//                     ))}
//                   </ul>
//                 ) : (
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
//                 )}

//                 {/* Shopify description sections, one collapsible row per heading */}
//                 <div className="mt-6">
//                   <ShopifyDescription part="details" html={descriptionHtml} status={commerce.descriptionStatus} extraSections={extraSections} />
//                 </div>

//                 {/* Authenticity Guarantee */}
//                 {!isPainting && <AuthenticityBadge />}

//                 {!isPainting && <div className="mt-8">
//                   <FrequentlyBoughtTogether currentProduct={product} />
//                 </div>}
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Related Products */}
//         {!isPainting && relatedProducts.length > 0 && (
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
//                 {isPainting ? 'You May Also Like' : 'Recently Viewed'}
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
//         showCartLabel={isPainting}
//       />

//       <Footer hideNewsletter={isPainting} beforeNewsletter={isPainting ? <VastuBottomSections /> : undefined} />
//     </div>
//   );
// };

// export default ProductDetail;


import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Heart, Truck, Shield, Minus, Plus, ZoomIn, Share2, Copy, MessageCircle, Frame, CheckCircle2 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { VastuBottomSections } from '@/components/product/VastuPromo';
import ProductCard from '@/components/product/ProductCard';
import WatermarkImage from '@/components/product/WatermarkImage';
import ImageZoom from '@/components/product/ImageZoom';
import StockWarning from '@/components/product/StockWarning';
import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether';
import MobileImageCarousel from '@/components/product/MobileImageCarousel';
import AddToCartAnimation from '@/components/cart/AddToCartAnimation';
import { useIsMobile } from '@/hooks/use-mobile';
import StickyAddToCart from '@/components/product/StickyAddToCart';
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
import { getProductById, type PaintingFrameId, type Product } from '@/data/products';
import { getPaintingCartProduct } from '@/lib/painting-selection';
import { useCommerceProduct } from '@/hooks/useShopifyCommerce';
import { useShopifyProductContent } from '@/hooks/useShopifyProductContent';
import { isVerifiedContentMatch, htmlToPlainText } from '@/lib/product-content';
import { BenefitTags } from '@/components/product/ProductExtraContent';
import { buildExtraSections } from '@/components/product/buildExtraSections';
import ShopifyDescription from '@/components/product/ShopifyDescription';
import { useListedProducts } from '@/hooks/useListedProducts';
import { SHOPIFY_PAINTING_PREFIX } from '@/lib/shopify-paintings';
import { Skeleton } from '@/components/ui/skeleton';
import type { ShopifyVariant } from '@/lib/shopify-storefront';
import { DEFAULT_PAINTING_FRAME, DEFAULT_PAINTING_SIZE_INDEX, listedPaintingOptions, paintingVariantFor, productPath, variantForSize, variantNumericId } from '@/lib/painting-default-variant';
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
  const { products, status: listingStatus, isListed } = useListedProducts();
  const recentlyViewed = useRecentlyViewed(id);

  // Reset state when product ID changes (navigation to different product)
  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const editorialProduct = id ? getProductById(id) ?? products.find(p => p.id === id) : undefined;
  // The URL selects the exact card variant; without it, the shared resolver picks the lowest available price.
  const commerce = useCommerceProduct(
    editorialProduct ?? ({ id: '', name: '', category: '', price: 0, image: '', rating: 0, reviews: 0, description: '', benefits: [], specifications: {}, inStock: false } as Product),
    undefined,
    searchParams.get('variant'),
  );
  const sizeIndex = commerce.selection?.sizeIndex ?? DEFAULT_PAINTING_SIZE_INDEX;
  const frameId: PaintingFrameId = commerce.selection?.frameId ?? DEFAULT_PAINTING_FRAME;
  const product = editorialProduct ? commerce.product : undefined;
  const variantAt = (size: number, frame: PaintingFrameId) => editorialProduct ? paintingVariantFor(editorialProduct, commerce.shopifyProduct, size, frame) : undefined;
  const variantOfSize = (size: number) => editorialProduct ? variantForSize(editorialProduct, commerce.shopifyProduct, size, frameId) : undefined;
  const selectVariant = (variant?: ShopifyVariant) => {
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
  const priceLabel = (v?: ShopifyVariant) => {
    return v ? `₹${Number(v.price.amount).toLocaleString('en-IN')}${v.availableForSale ? '' : ' (sold out)'}` : 'Unavailable';
  };

  const handleCartAnimationComplete = useCallback(() => {
    setShowCartAnimation(false);
  }, []);

  if (listingStatus === 'loading' && (editorialProduct || id?.startsWith(SHOPIFY_PAINTING_PREFIX))) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container-custom py-2 md:py-12">
          <div role="status" aria-label="Loading product" className="mx-auto max-w-3xl space-y-4">
            <Skeleton className="aspect-square w-full rounded-none" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-24 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Unknown products, and ones Shopify no longer lists, get the same page.
  if (!product || !isListed(product.id)) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-display font-bold mb-3">Product not available</h1>
            <p className="mb-6 text-muted-foreground">This product is no longer in our collection.</p>
            <Button asChild>
              <Link to="/shop">Go to Shop</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const sizeOptions = product.sizeOptions;
  const frameOptions = product.frameOptions;
  const offered = listedPaintingOptions(product, commerce.shopifyProduct, sizeIndex);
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
        <section className={isPainting ? "py-2 md:py-12" : "py-8 md:py-12"}>
          <div className="container-custom">
            <div className={isPainting ? "mx-auto grid max-w-3xl grid-cols-1 gap-6" : "grid lg:grid-cols-2 gap-6 lg:gap-12"}>
              {/* Product Images */}
              <div className={isPainting ? "artwork-gallery min-w-0 space-y-3 self-start" : "space-y-3"}>
                {/* Mobile: Swipe Carousel | Desktop: Static Image */}
                {isMobile && product.images && product.images.length > 1 ? (
                  <MobileImageCarousel
                    images={product.images}
                    productName={product.name}
                    discount={discount}
                    bestSeller={product.bestSeller}
                    sharp={isPainting}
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
                      <div role="group" aria-label="Artwork images" className={isPainting ? "flex gap-1 md:gap-3 overflow-x-auto pb-2 justify-start snap-x snap-mandatory" : "flex gap-2 md:gap-3 overflow-x-auto pb-2 px-1 justify-start snap-x snap-mandatory"}>
                        {product.images.map((img, index) => (
                          <button
                            key={index}
                            aria-label={`View image ${index + 1}`}
                            aria-pressed={selectedImageIndex === index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`snap-start flex-shrink-0 ${isPainting ? "w-[calc((100%_-_0.75rem)/4)] aspect-square md:w-20 md:h-20 rounded-none" : "w-14 h-14 md:w-20 md:h-20 rounded-md md:rounded-lg"} overflow-hidden border-2 transition-all ${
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
                {isPainting && <h1 className="mb-4 line-clamp-2 font-display text-2xl leading-tight text-foreground md:text-4xl">{product.name}</h1>}
                {!isPainting && <>
                <p className="text-sm text-primary uppercase tracking-wider font-medium mb-2">
                  {product.category}
                </p>
                <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                  {product.name}
                </h1>

                </>}



                {/* Price */}
                <div className="flex items-center gap-4 mb-6">
                  {priceLoading ? (
                    <span role="status" aria-label="Loading price" className="block h-10 w-32 rounded bg-muted animate-pulse" />
                  ) : paintingUnavailable ? (
                    <span className="text-2xl font-semibold text-muted-foreground">{product.shopifyMatched ? 'Out of stock' : 'Unavailable'}</span>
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
                {sizeOptions && frameOptions && offered.sizes.length > 0 && (
                  <section aria-label="Customize your painting" className="atelier-selection mb-6 border border-border bg-card">
                    <div className="border-b border-border px-4 py-4 sm:px-5">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Made for your space</p>
                      <h2 className="font-display text-xl text-foreground">Size & framing</h2>
                    </div>
                    <div className="space-y-5 p-4 sm:p-5">
                      <div>
                        <label htmlFor="painting-size" className="mb-2 block text-sm font-semibold">Select size <span className="font-normal text-muted-foreground">(inches)</span></label>
                        <select
                          id="painting-size"
                          value={sizeIndex}
                          disabled={priceLoading}
                          onChange={(event) => selectVariant(variantOfSize(Number(event.target.value)))}
                          className="min-h-12 w-full min-w-0 rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/25"
                        >
                          {offered.sizes.map(({ size, index: i }) => (
                            <option key={size.label} value={i} disabled={!variantOfSize(i)}>
                              {size.label.replace(' inch', '')} — {priceLabel(variantOfSize(i))}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="painting-framing" className="mb-2 block text-sm font-semibold">Select framing</label>
                        <select
                          id="painting-framing"
                          value={frameId}
                          disabled={priceLoading}
                          onChange={(event) => selectVariant(variantAt(sizeIndex, event.target.value as PaintingFrameId))}
                          aria-describedby="painting-framing-description"
                          className="min-h-12 w-full min-w-0 rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/25"
                        >
                          {offered.frames.map((frame) => (
                            <option key={frame.id} value={frame.id} disabled={!variantAt(sizeIndex, frame.id)}>
                              {frame.id === 'gallery-wrap' ? 'Gallery Wrap' : frame.name} — {priceLabel(variantAt(sizeIndex, frame.id))}
                            </option>
                          ))}
                        </select>
                        <p id="painting-framing-description" className="mt-2 text-xs leading-relaxed text-muted-foreground">{frameOptions.find(frame => frame.id === frameId)?.description}</p>
                      </div>
                    </div>
                    <div aria-live="polite" aria-atomic="true" className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background px-4 py-4 sm:px-5">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your selection</p>
                        <p className="mt-1 text-xs leading-relaxed">{selectedSize?.label.replace(' inch', '″')} · {selectedFrameName?.replace(' (Pinecone Wood)', '')}</p>
                      </div>
                      <span className="font-display text-xl text-primary">{priceLoading ? '…' : product.inStock ? `₹${unitPrice.toLocaleString('en-IN')}` : product.shopifyMatched ? 'Out of stock' : 'Unavailable'}</span>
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
                  {!isPainting && <DropdownMenu>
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
                  </DropdownMenu>}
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

                {!isPainting && <div className="mt-8">
                  <FrequentlyBoughtTogether currentProduct={product} />
                </div>}
              </div>
            </div>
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

      <Footer hideNewsletter={isPainting} beforeNewsletter={isPainting ? <VastuBottomSections /> : undefined} />
    </div>
  );
};

export default ProductDetail;
