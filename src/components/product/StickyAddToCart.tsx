import React, { useEffect, useRef, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface StickyAddToCartProps {
  product: Product;
  onAddToCart: () => void;
  onBuyNow: () => void;
  showCartLabel?: boolean;
}

const StickyAddToCart: React.FC<StickyAddToCartProps> = ({ product, onAddToCart, onBuyNow, showCartLabel = false }) => {
  const { isInCart } = useCart();
  const [visible, setVisible] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const bar = barRef.current;
    if (!visible || !bar) return;
    const update = () => document.body.style.setProperty('--mobile-purchase-height', `${bar.getBoundingClientRect().height}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      document.body.style.removeProperty('--mobile-purchase-height');
    };
  }, [visible]);

  useEffect(() => {
    const handleScroll = () => {
      // Show after scrolling past 500px (past the main CTA area)
      setVisible(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={barRef}
          initial={{ y: reducedMotion ? 0 : 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reducedMotion ? 0 : 24, opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          role="region"
          aria-label="Quick purchase"
          className="mobile-purchase-bar fixed inset-x-0 z-40 md:hidden border-t border-border bg-background shadow-elevated"
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 shrink-0">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Total</p>
              <p className="text-base font-semibold tabular-nums text-foreground">{product.sizeOptions?.length && product.commerceLoading ? '…' : product.sizeOptions?.length && !product.inStock ? (product.shopifyMatched ? 'Out of stock' : 'Unavailable') : `₹${product.price.toLocaleString('en-IN')}`}</p>
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2">
            <Button
              className="h-12 min-w-0 flex-1 px-3 text-xs font-medium"
              onClick={onBuyNow}
              disabled={!product.inStock}
            >
              Buy Now
            </Button>
            <Button
              size="sm"
              variant="outline"
              className={`${showCartLabel ? "min-w-0 flex-1 px-2 text-[10px] sm:text-xs" : "w-12 shrink-0"} h-12 rounded-sm border-border bg-card text-primary hover:bg-muted hover:text-primary`}
              aria-label={isInCart(product.id) ? 'In Cart' : 'Add to Cart'}
              onClick={onAddToCart}
              disabled={!product.inStock || isInCart(product.id)}
            >
              {showCartLabel ? (isInCart(product.id) ? 'In Cart' : 'Add to Cart') : <ShoppingCart className="w-5 h-5" />}
            </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickyAddToCart;
