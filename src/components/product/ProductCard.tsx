import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Eye, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/data/products';
import WatermarkImage from '@/components/product/WatermarkImage';
import { useCommerceProduct } from '@/hooks/useShopifyCommerce';
import { productPath } from '@/lib/painting-default-variant';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useExpressCheckout } from '@/hooks/useExpressCheckout';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product: editorialProduct, compact = false }) => {
  // Price, compare-at price and availability come from Shopify.
  const { product, variant, caption } = useCommerceProduct(editorialProduct);
  // Paintings show their 12×8 Rolled Canvas Shopify price by default, and their link opens that exact variant.
  const isPainting = !!product.sizeOptions?.length;
  const priceLoading = isPainting && !!product.commerceLoading;
  const paintingUnavailable = isPainting && !priceLoading && !product.inStock;
  const href = productPath(product.id, isPainting ? variant : undefined);
  const navigate = useNavigate();
  const { addItem, isInCart } = useCart();
  const express = useExpressCheckout();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user } = useAuth();

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to add items to your wishlist." });
      return;
    }
    toggleWishlist(product.id);
    toast({
      title: isInWishlist(product.id) ? "Removed from Wishlist" : "Added to Wishlist",
      description: isInWishlist(product.id) ? `${product.name} removed from wishlist.` : `${product.name} added to your wishlist.`,
    });
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.sizeOptions?.length) { navigate(href); return; }
    addItem(product).then(ok => ok && toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    }));
  };

    const newArrival = ['Export Business Booster Vastu Painting', 'Sacred Swastik Vastu Painting', 'Shree Yantra & Blooming Lotus Vastu Painting'].includes(editorialProduct.name);
  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  if (isPainting) {
    return (
      <article aria-label={product.name} className="atelier-theme group flex h-full flex-col border border-border bg-card rounded-sm">
        <Link to={href} aria-label={`View ${product.name}`} className={`relative block overflow-hidden bg-muted ${compact ? 'aspect-[5/4] p-3 sm:p-5' : 'aspect-[5/4] p-3 sm:p-6 md:p-8'}`}>
          <WatermarkImage src={product.image} alt={product.name} className="w-full h-full object-contain transition-transform duration-500 motion-safe:group-hover:scale-[1.025]" />
        </Link>
        <div className={`flex flex-1 flex-col ${compact ? 'p-3 sm:p-4' : 'p-3 sm:p-5 md:p-6'}`}>
          <p className="mb-2 text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Ankshaastra · Vastu Collection</p>
          <h3 className={`font-display font-normal leading-snug ${compact ? 'text-sm sm:text-lg' : 'text-base sm:text-xl'}`}>
            <Link to={href} className="hover:text-primary">{product.name}</Link>
          </h3>
          <div className="mt-3 mb-4">
            {priceLoading ? <span role="status" aria-label="Loading price" className="block h-6 w-24 bg-muted animate-pulse" />
              : paintingUnavailable ? <p className="text-sm text-muted-foreground">Unavailable</p>
              : <p className="text-primary text-base sm:text-lg font-medium"><span className="mr-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">From</span>₹{product.price.toLocaleString('en-IN')}</p>}
            {caption && !paintingUnavailable && <p className="mt-1 text-[10px] sm:text-xs text-muted-foreground leading-relaxed">{caption}</p>}
          </div>
          <Link to={href} className="mt-auto min-h-11 inline-flex items-center justify-between gap-2 border-t border-border pt-3 text-xs sm:text-sm font-medium text-primary">
            View Artwork <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  if (compact) {
    const needsOptions = !!product.sizeOptions?.length;
    const unavailable = !product.inStock || !!product.comingSoon || priceLoading;
    const purchase = async (buyNow: boolean) => {
      if (unavailable) return;
      if (needsOptions) {
        navigate(href);
        return;
      }
      if (!isInCart(product.id) && !(await addItem(product))) return;
      if (buyNow) await express.checkout();
      else toast({ title: 'Added to Cart', description: `${product.name} has been added to your cart.` });
    };
    return (
      <article aria-label={product.name} className="rounded-xl border border-border bg-card overflow-hidden flex flex-col">
        <Link to={href} className="block relative aspect-[3/2] sm:aspect-[5/4] bg-muted overflow-hidden" aria-label={`View ${product.name}`}>
          <WatermarkImage src={product.image} alt={product.name} className="w-full h-full object-contain" />
          {newArrival && <span className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded-md text-[9px] sm:text-[10px] font-semibold">New</span>}
          {product.bestSeller && <span className="absolute top-2 left-2 bg-card/95 text-primary px-2 py-1 rounded-md text-[9px] sm:text-[10px] font-semibold">Best Seller</span>}
        </Link>
        <div className="p-2.5 sm:p-3 flex flex-col flex-1">
          <Link to={href} className="font-display font-semibold text-xs sm:text-base leading-snug line-clamp-2 min-h-[2.6em] hover:text-primary">{product.name}</Link>
          {priceLoading ? <span role="status" aria-label="Loading price" className="block h-5 sm:h-7 w-20 rounded bg-muted animate-pulse mt-1 mb-2" />
            : paintingUnavailable ? <p className="text-muted-foreground font-semibold text-sm sm:text-base mt-1 mb-2">Unavailable</p>
            : <p className={`text-primary font-bold text-sm sm:text-lg mt-1 ${caption ? 'mb-0.5' : 'mb-2'}`}>{isPainting && <span className="mr-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">From</span>}₹{product.price.toLocaleString('en-IN')}</p>}
          {caption && !paintingUnavailable && <p className="text-[10px] sm:text-xs text-muted-foreground mb-2">{caption}</p>}
          {!priceLoading && !paintingUnavailable && discount > 0 && <p className="text-[10px] sm:text-xs text-muted-foreground mb-2"><span className="line-through">₹{product.originalPrice!.toLocaleString('en-IN')}</span><span className="text-sage ml-1.5">Save ₹{(product.originalPrice! - product.price).toLocaleString('en-IN')}</span></p>}
          <div className="mt-auto flex gap-1.5">
            <Button className="flex-1 min-h-11 h-11 px-2 text-xs sm:text-sm font-semibold" disabled={unavailable} onClick={() => purchase(true)}>Buy Now</Button>
            <Button variant="outline" size="icon" aria-label={!needsOptions && isInCart(product.id) ? 'In Cart' : 'Add to Cart'} title={!needsOptions && isInCart(product.id) ? 'In Cart' : 'Add to Cart'} className="shrink-0 w-11 h-11 border-primary/40 text-primary" disabled={unavailable || (!needsOptions && isInCart(product.id))} onClick={() => purchase(false)}><ShoppingCart className="w-4 h-4" /></Button>
          </div>
          {needsOptions && <p className="text-[10px] text-muted-foreground text-center mt-1.5">Select size & frame first</p>}
          {unavailable && !isPainting && <p className="text-xs text-muted-foreground mt-1">{product.comingSoon ? 'Coming Soon' : 'Out of Stock'}</p>}
        </div>
      </article>
    );
  }

  return (
    <Link to={href} className="group">
      <div className="card-spiritual overflow-hidden">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <WatermarkImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {discount > 0 && !priceLoading && !paintingUnavailable && (
              <Badge className="bg-destructive text-destructive-foreground text-xs">
                -{discount}%
              </Badge>
            )}
            {product.comingSoon && (
              <Badge className="bg-secondary text-secondary-foreground text-xs">
                Coming Soon
              </Badge>
            )}
            {product.bestSeller && (
              <Badge className="bg-primary text-primary-foreground text-xs">
                Best Seller
              </Badge>
            )}
          </div>

          {newArrival && <Badge className="absolute bottom-3 left-3 bg-primary text-primary-foreground text-xs">New</Badge>}

          {/* Quick Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto">
            <button
              onClick={handleToggleWishlist}
              className={`w-9 h-9 rounded-full backdrop-blur-sm flex items-center justify-center transition-colors shadow-soft ${
                isInWishlist(product.id)
                  ? 'bg-destructive text-destructive-foreground'
                  : 'bg-background/90 hover:bg-primary hover:text-primary-foreground'
              }`}
            >
              <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
            </button>
            <button className="w-9 h-9 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors shadow-soft">
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart Overlay - Desktop hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-foreground/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto hidden md:block">
            {product.sizeOptions?.length ? (
              <Button className="w-full btn-gold text-sm" disabled={product.comingSoon}>
                {product.comingSoon ? 'Coming Soon' : 'Choose Size & Frame'}
              </Button>
            ) : (
              <Button 
                onClick={handleAddToCart}
                className="w-full btn-gold text-sm"
                disabled={isInCart(product.id)}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {isInCart(product.id) ? 'In Cart' : 'Add to Cart'}
              </Button>
            )}
          </div>

          {/* Quick Add - Mobile: always-visible small button */}
          <button
            onClick={handleAddToCart}
            disabled={isInCart(product.id) || !product.inStock || !!product.sizeOptions?.length}
            className={`absolute bottom-2 right-2 md:hidden w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors ${
              isInCart(product.id) 
                ? 'bg-primary/50 text-primary-foreground cursor-default' 
                : 'bg-primary text-primary-foreground active:scale-95'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Category */}
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
            {product.category}
          </p>

          {/* Name */}
          <h3 className="font-display font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-3.5 h-3.5 ${
                    i < Math.floor(product.rating) 
                      ? 'text-gold fill-gold' 
                      : 'text-muted-foreground'
                  }`} 
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              ({product.reviews})
            </span>
          </div>

          {/* Price */}
          {priceLoading ? (
            <span role="status" aria-label="Loading price" className="block h-7 w-24 rounded bg-muted animate-pulse" />
          ) : paintingUnavailable ? (
            <span className="text-base font-semibold text-muted-foreground">Unavailable</span>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">
                {isPainting && <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">From</span>}₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          )}
          {caption && !paintingUnavailable && <p className="text-xs text-muted-foreground mt-0.5">{caption}</p>}

          {/* Stock Status */}
          {priceLoading ? null : product.comingSoon ? (
            <p className="text-xs mt-2 text-muted-foreground">○ Launching soon</p>
          ) : !product.inStock ? (
            <p className="text-xs mt-2 text-destructive">○ Out of Stock</p>
          ) : product.stock !== undefined && product.stock <= 5 ? (
            <p className="text-xs mt-2 text-amber-600 font-semibold">🔥 Only {product.stock} left!</p>
          ) : (
            <p className="text-xs mt-2 text-sage">● In Stock</p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
