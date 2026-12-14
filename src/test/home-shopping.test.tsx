import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProductCard from '@/components/product/ProductCard';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import type { Product } from '@/data/products';

const { addItem, isInCart } = vi.hoisted(() => ({ addItem: vi.fn(), isInCart: vi.fn(() => false) }));
vi.mock('@/context/CartContext', () => ({ useCart: () => ({ addItem, isInCart, state: { itemCount: 0 } }) }));
vi.mock('@/hooks/useShopifyCommerce', () => ({ useCommerceProduct: (p: Product) => ({ product: p }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/context/WishlistContext', () => ({ useWishlist: () => ({ isInWishlist: () => false, toggleWishlist: vi.fn() }) }));
vi.mock('@/components/search/SearchDialog', () => ({ default: () => null }));
vi.mock('@/hooks/use-toast', () => ({ toast: vi.fn() }));
const product = { id: 'r1', name: 'Rudraksh', price: 1000, category: 'rudraksha', image: '/r.webp', inStock: true } as Product;
const showCard = (p = product) => render(<MemoryRouter><Routes><Route path="/" element={<ProductCard product={p} compact />} /><Route path="/checkout" element={<p>Checkout screen</p>} /><Route path="/product/:id" element={<p>Choose options screen</p>} /></Routes></MemoryRouter>);
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); isInCart.mockReturnValue(false); addItem.mockResolvedValue(true); });

describe('homepage product actions', () => {
  it('Add to Cart adds the selected product', () => {
    showCard(); fireEvent.click(screen.getByRole('button', { name: 'Add to Cart' }));
    expect(addItem).toHaveBeenCalledWith(product);
    expect(screen.queryByText('Checkout screen')).not.toBeInTheDocument();
  });
  it('Buy Now adds the product before opening checkout', async () => {
    showCard(); fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
    expect(addItem).toHaveBeenCalledWith(product);
    expect(await screen.findByText('Checkout screen')).toBeInTheDocument();
  });
  it('Buy Now stays on the page when Shopify rejects the item', async () => {
    addItem.mockResolvedValue(false); showCard(); fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
    await waitFor(() => expect(addItem).toHaveBeenCalled());
    expect(screen.queryByText('Checkout screen')).not.toBeInTheDocument();
  });
  it('an unavailable product cannot be added', () => {
    showCard({ ...product, inStock: false });
    fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
    expect(addItem).not.toHaveBeenCalled();
  });
  it('Buy Now does not duplicate an item already in the cart', async () => {
    isInCart.mockReturnValue(true); showCard(); fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
    expect(addItem).not.toHaveBeenCalled(); expect(await screen.findByText('Checkout screen')).toBeInTheDocument();
  });
  it.each(['Buy Now', 'Add to Cart'])('%s requires painting options before adding an item', name => {
    showCard({ ...product, sizeOptions: [{ label: '12×8', price: 1000, prices: { rolled: 1000, 'gallery-wrap': 2000, 'floating-black': 3000, 'floating-white': 3000, 'floating-brown': 3000, 'floating-golden': 3300 } }] });
    fireEvent.click(screen.getByRole('button', { name }));
    expect(addItem).not.toHaveBeenCalled(); expect(screen.getByText('Choose options screen')).toBeInTheDocument();
  });
});

describe('mobile capsule dock', () => {
  const showDock = () => render(<MemoryRouter><MobileBottomNav /></MemoryRouter>);
  it('starts hidden and reveals after a screen touch', () => {
    showDock(); expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument();
    expect(screen.getByText('Home').closest('button')).toHaveAttribute('tabindex', '-1');
    fireEvent.pointerDown(window);
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toHaveAttribute('aria-hidden', 'false');
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('tabindex', '0');
  });
  it('reveals after a slight upward scroll, not a downward scroll', () => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 }); showDock();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 100 }); fireEvent.scroll(window);
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 99 }); fireEvent.scroll(window);
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toHaveAttribute('aria-hidden', 'false');
  });
});
