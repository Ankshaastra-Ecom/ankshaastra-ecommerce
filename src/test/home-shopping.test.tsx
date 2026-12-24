import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProductCard from '@/components/product/ProductCard';
import type { Product } from '@/data/products';

const { addItem, isInCart, checkout } = vi.hoisted(() => ({ addItem: vi.fn(), isInCart: vi.fn(() => false), checkout: vi.fn() }));
vi.mock('@/hooks/useExpressCheckout', () => ({ useExpressCheckout: () => ({ checkout, busy: false }) }));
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
    await waitFor(() => expect(checkout).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Checkout screen')).not.toBeInTheDocument();
  });
  it('Buy Now stays on the page when Shopify rejects the item', async () => {
    addItem.mockResolvedValue(false); showCard(); fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
    await waitFor(() => expect(addItem).toHaveBeenCalled());
    expect(screen.queryByText('Checkout screen')).not.toBeInTheDocument();
    expect(checkout).not.toHaveBeenCalled();
  });
  it('an unavailable product cannot be added', () => {
    showCard({ ...product, inStock: false });
    fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
    expect(addItem).not.toHaveBeenCalled();
  });
  it('Buy Now does not duplicate an item already in the cart', async () => {
    isInCart.mockReturnValue(true); showCard(); fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
    expect(addItem).not.toHaveBeenCalled(); await waitFor(() => expect(checkout).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Checkout screen')).not.toBeInTheDocument();
  });
  it('opens painting options before adding an unconfigured artwork', () => {
    showCard({ ...product, sizeOptions: [{ label: '12×8', price: 1000, prices: { rolled: 1000, 'gallery-wrap': 2000, 'floating-black': 3000, 'floating-white': 3000, 'floating-brown': 3000, 'floating-golden': 3300 } }] });
    fireEvent.click(screen.getByRole('link', { name: 'View Artwork' }));
    expect(addItem).not.toHaveBeenCalled(); expect(screen.getByText('Choose options screen')).toBeInTheDocument();
  });
});

