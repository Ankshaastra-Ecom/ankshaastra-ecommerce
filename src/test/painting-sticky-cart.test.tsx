import React from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import StickyAddToCart from '@/components/product/StickyAddToCart';
import { getProductById } from '@/data/products';
const { isInCart } = vi.hoisted(() => ({ isInCart: vi.fn(() => false) }));
vi.mock('@/context/CartContext', () => ({ useCart: () => ({ isInCart }) }));
vi.mock('framer-motion', () => ({ useReducedMotion: () => true, AnimatePresence: ({ children }: any) => children, motion: { div: React.forwardRef(({ initial, animate, exit, transition, ...props }: any, ref) => <div {...props} ref={ref} />) } }));
beforeEach(() => { isInCart.mockReturnValue(false); vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} }); Object.defineProperty(window, 'scrollY', { configurable: true, value: 600 }); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('adds the selected painting once without initiating payment', () => {
  const add = vi.fn(), buy = vi.fn();
  render(<StickyAddToCart product={getProductById('vpt-61')!} onAddToCart={add} onBuyNow={buy} showCartLabel />);
  fireEvent.scroll(window);
  fireEvent.click(within(screen.getByRole('region', { name: 'Quick purchase' })).getByRole('button', { name: 'Add to Cart' }));
  expect(add).toHaveBeenCalledTimes(1);
  expect(buy).not.toHaveBeenCalled();
});
it('prevents another add when the selected painting is already in the cart', () => {
  isInCart.mockReturnValue(true);
  const add = vi.fn();
  render(<StickyAddToCart product={getProductById('vpt-61')!} onAddToCart={add} onBuyNow={vi.fn()} showCartLabel />);
  fireEvent.scroll(window);
  const button = screen.getByRole('button', { name: 'In Cart' });
  fireEvent.click(button);
  expect(button).toBeDisabled();
  expect(add).not.toHaveBeenCalled();
});
