import React, { useEffect, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface StickyAddToCartProps {
  product: Product;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

const StickyAddToCart: React.FC<StickyAddToCartProps> = ({ product, onAddToCart, onBuyNow }) => {
  const { isInCart } = useCart();
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();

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
          initial={{ y: reducedMotion ? 0 : 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reducedMotion ? 0 : 24, opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          role="region"
          aria-label="Quick purchase"
          className="mobile-purchase-bar fixed left-3 right-3 z-40 md:hidden rounded-lg border border-border bg-card/95 backdrop-blur-xl shadow-elevated"
        >
          <div className="p-3">
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="min-w-0 truncate text-xs font-medium text-foreground">{product.name}</p>
              <p className="shrink-0 text-base font-semibold tabular-nums text-primary">{product.sizeOptions?.length && product.commerceLoading ? '…' : product.sizeOptions?.length && !product.inStock ? 'Unavailable' : `₹${product.price.toLocaleString('en-IN')}`}</p>
            </div>
            <div className="flex items-center gap-2">
            <Button
              className="h-12 flex-1 rounded-sm text-sm font-medium tracking-wide bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={onBuyNow}
              disabled={!product.inStock}
            >
              Buy Now
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="w-12 h-12 shrink-0 rounded-sm border-border bg-card text-primary hover:bg-muted hover:text-primary"
              aria-label={isInCart(product.id) ? 'In Cart' : 'Add to Cart'}
              onClick={onAddToCart}
              disabled={!product.inStock || isInCart(product.id)}
            >
              <ShoppingCart className="w-5 h-5" />
            </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickyAddToCart;
