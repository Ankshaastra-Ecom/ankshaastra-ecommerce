import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import type { Product } from '@/data/products';
import { toast } from '@/hooks/use-toast';
import {
  addCartLines, createCart, getCart, isMissingCartError, removeCartLines, updateBuyerIdentity,
  updateCartLines, updateDiscountCodes, type BuyerIdentity, type ShopifyCart,
} from '@/lib/shopify-storefront';
import { trackAddToCart } from '@/lib/tracking';

export interface CartItem {
  product: Product;
  quantity: number;
  lineId: string;
  merchandiseId: string;
  available: boolean;
}

interface CartState {
  items: CartItem[];
  /** Shopify subtotal before cart-level discounts. */
  total: number;
  itemCount: number;
}

interface CartContextType {
  state: CartState;
  cart: ShopifyCart | null;
  isBusy: boolean;
  addItem: (product: Product, quantity?: number) => Promise<boolean>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  applyDiscountCode: (code: string) => Promise<ShopifyCart | null>;
  removeDiscountCodes: () => Promise<void>;
  setBuyerIdentity: (identity: BuyerIdentity) => Promise<void>;
  refresh: () => Promise<void>;
  /** The latest Shopify cart, readable right after an awaited cart change (state updates lag a render). */
  getCart: () => ShopifyCart | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CART_ID_KEY = 'ankshaastra_shopify_cart_id';
/** Display data (photo, local link) per Shopify variant; prices always come from Shopify. */
export const CART_DISPLAY_KEY = 'ankshaastra_shopify_cart_display';
const LEGACY_CART_KEY = 'ankshaastra_cart';

type DisplayMap = Record<string, Product>;
const readDisplay = (): DisplayMap => { try { return JSON.parse(localStorage.getItem(CART_DISPLAY_KEY) || '{}'); } catch { return {}; } };

export function buildItems(cart: ShopifyCart | null, display: DisplayMap): CartItem[] {
  if (!cart) return [];
  return cart.lines.map(line => {
    const base = display[line.merchandiseId];
    const title = line.variantTitle && line.variantTitle !== 'Default Title' ? `${line.productTitle} — ${line.variantTitle}` : line.productTitle;
    const product: Product = {
      ...(base ?? { id: line.productHandle, category: '', image: '', rating: 0, reviews: 0, description: '', benefits: [], specifications: {} }),
      id: base?.id ?? line.merchandiseId,
      name: title,
      price: Number(line.unitPrice.amount),
      originalPrice: undefined,
      currency: line.unitPrice.currencyCode,
      inStock: line.available,
      shopifyVariantId: line.merchandiseId,
    } as Product;
    return { product, quantity: line.quantity, lineId: line.id, merchandiseId: line.merchandiseId, available: line.available };
  });
}

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCartState] = useState<ShopifyCart | null>(null);
  const [display, setDisplay] = useState<DisplayMap>(readDisplay);
  const [isBusy, setBusy] = useState(false);
  const cartRef = useRef<ShopifyCart | null>(null);

  const setCart = useCallback((c: ShopifyCart | null) => {
    cartRef.current = c;
    setCartState(c);
    if (c) localStorage.setItem(CART_ID_KEY, c.id); else localStorage.removeItem(CART_ID_KEY);
  }, []);

  const rememberDisplay = useCallback((variantId: string, product: Product) => {
    setDisplay(prev => {
      const next = { ...prev, [variantId]: { ...product, images: undefined, sizeOptions: undefined, frameOptions: undefined } as Product };
      localStorage.setItem(CART_DISPLAY_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart(null);
    localStorage.removeItem(CART_DISPLAY_KEY);
    setDisplay({});
  }, [setCart]);

  const refresh = useCallback(async () => {
    const id = localStorage.getItem(CART_ID_KEY);
    if (!id) return;
    try {
      const c = await getCart(id);
      // Expired, invalid or completed carts come back null or empty: start fresh.
      if (!c || c.totalQuantity === 0) clearCart(); else setCart(c);
    } catch (e) {
      console.error('Cart sync failed', e);
    }
  }, [clearCart, setCart]);

  useEffect(() => {
    localStorage.removeItem(LEGACY_CART_KEY); // old locally-priced cart is no longer used
    refresh();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refresh]);

  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    try { return await fn(); }
    catch (e: any) {
      if (isMissingCartError(String(e?.message))) { clearCart(); toast({ title: 'Your cart expired', description: 'Please add the items again.' }); }
      else toast({ title: 'Cart update failed', description: e?.message ?? 'Please try again.', variant: 'destructive' });
      return null;
    } finally { setBusy(false); }
  }, [clearCart]);

  const items = useMemo(() => buildItems(cart, display), [cart, display]);
  const findItem = (productId: string) => items.find(i => i.product.id === productId || i.merchandiseId === productId);

  const addItem = useCallback(async (product: Product, quantity = 1) => {
    const variantId = product.shopifyVariantId;
    if (!variantId || product.inStock === false) {
      toast({ title: 'Not available right now', description: `${product.name} cannot be bought online at the moment.`, variant: 'destructive' });
      return false;
    }
    rememberDisplay(variantId, product);
    const result = await run(async () => {
      const current = cartRef.current;
      if (!current) return createCart([{ merchandiseId: variantId, quantity }]);
      try {
        return await addCartLines(current.id, [{ merchandiseId: variantId, quantity }]);
      } catch (e: any) {
        if (!isMissingCartError(String(e?.message))) throw e;
        return createCart([{ merchandiseId: variantId, quantity }]); // recover from an expired cart
      }
    });
    if (result) {
      setCart(result);
      const line = result.lines.find(l => l.merchandiseId === variantId);
      if (line) trackAddToCart({ variantGid: variantId, name: product.name, price: Number(line.unitPrice.amount), quantity, currency: line.unitPrice.currencyCode });
    }
    return !!result;
  }, [rememberDisplay, run, setCart]);

  const updateQuantity = useCallback(async (productId: string, quantity: number) => {
    const item = findItem(productId);
    const current = cartRef.current;
    if (!item || !current) return;
    const result = await run(() => quantity <= 0 ? removeCartLines(current.id, [item.lineId]) : updateCartLines(current.id, [{ id: item.lineId, quantity }]));
    if (result) result.totalQuantity === 0 ? clearCart() : setCart(result);
  }, [items, run, setCart, clearCart]);

  const removeItem = useCallback((productId: string) => updateQuantity(productId, 0), [updateQuantity]);

  const applyDiscountCode = useCallback(async (code: string) => {
    const current = cartRef.current;
    if (!current) return null;
    const existing = current.discountCodes.map(d => d.code);
    const result = await run(() => updateDiscountCodes(current.id, [...new Set([...existing, code.trim()])]));
    if (result) setCart(result);
    return result;
  }, [run, setCart]);

  const removeDiscountCodes = useCallback(async () => {
    const current = cartRef.current;
    if (!current) return;
    const result = await run(() => updateDiscountCodes(current.id, []));
    if (result) setCart(result);
  }, [run, setCart]);

  const setBuyerIdentity = useCallback(async (identity: BuyerIdentity) => {
    const current = cartRef.current;
    if (!current) return;
    try { setCart(await updateBuyerIdentity(current.id, identity)); }
    catch (e) { console.warn('Could not pass buyer details to Shopify', e); }
  }, [setCart]);

  const state: CartState = {
    items,
    total: cart ? Number(cart.subtotal.amount) : 0,
    itemCount: cart?.totalQuantity ?? 0,
  };

  return (
    <CartContext.Provider value={{
      state, cart, isBusy, addItem, removeItem, updateQuantity, clearCart,
      isInCart: id => !!findItem(id), applyDiscountCode, removeDiscountCodes, setBuyerIdentity, refresh, getCart: () => cartRef.current,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
