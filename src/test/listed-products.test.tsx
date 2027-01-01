import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getProductById, products, type Product } from '@/data/products';
import type { ShopifyProduct } from '@/lib/shopify-storefront';

const { fetchCatalog } = vi.hoisted(() => ({ fetchCatalog: vi.fn() }));
vi.mock('@/lib/shopify-storefront', async (orig) => ({ ...(await orig<typeof import('@/lib/shopify-storefront')>()), fetchAllShopifyProducts: fetchCatalog }));
vi.mock('@/context/CartContext', () => ({ useCart: () => ({ addItem: vi.fn(), isInCart: () => false, state: { items: [], itemCount: 0 } }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/context/WishlistContext', () => ({ useWishlist: () => ({ isInWishlist: () => false, toggleWishlist: vi.fn(), wishlistIds: [] }) }));
vi.mock('@/hooks/useExpressCheckout', () => ({ useExpressCheckout: () => ({ checkout: vi.fn(), busy: false }) }));
vi.mock('@/components/layout/Header', () => ({ default: () => null }));
vi.mock('@/components/SEO', () => ({ default: () => null }));

const { default: Shop } = await import('@/pages/Shop');
const { default: ProductDetail } = await import('@/pages/ProductDetail');
const { useListedProducts } = await import('@/hooks/useListedProducts');
const { useRecentlyViewed } = await import('@/hooks/use-recently-viewed');

const bracelet = getProductById('cry-33')!;
const hidden = getProductById('cry-21')!;
const listing = (p: Product, available = true): ShopifyProduct => ({
  id: `gid://${p.id}`, handle: '', title: p.name, availableForSale: available, description: '', descriptionHtml: '', options: [],
  variants: [{ id: `gid://v/${p.id}`, title: 'Default Title', availableForSale: available, price: { amount: '999', currencyCode: 'INR' }, compareAtPrice: null, selectedOptions: [{ name: 'Title', value: 'Default Title' }] }],
});
const wrap = (children: React.ReactNode, path = '/') => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  </QueryClientProvider>
);
const open = (path: string) => render(wrap(
  <Routes><Route path="/shop" element={<Shop />} /><Route path="/shop/:category" element={<Shop />} /><Route path="/product/:id" element={<ProductDetail />} /></Routes>, path));

beforeEach(() => { localStorage.clear(); window.scrollTo = vi.fn() as unknown as typeof window.scrollTo; });
afterEach(cleanup);

describe('shop follows the live Shopify catalog', () => {
  it('shows a skeleton and no product names while loading', () => {
    fetchCatalog.mockReturnValue(new Promise(() => {}));
    open('/shop');
    expect(screen.getByRole('status', { name: 'Loading products' })).toBeInTheDocument();
    expect(screen.queryByText(bracelet.name)).not.toBeInTheDocument();
  });
  it('shows a listed sold-out product as Out of Stock and hides an unlisted one and its category', async () => {
    fetchCatalog.mockResolvedValue([listing(bracelet, false)]);
    open('/shop');
    expect(await screen.findByRole('heading', { name: bracelet.name })).toBeInTheDocument();
    expect(screen.getByText(/Out of Stock/)).toBeInTheDocument();
    expect(screen.queryByText(hidden.name)).not.toBeInTheDocument();
    expect(screen.queryByText('Vastu Paintings')).not.toBeInTheDocument();
  });
  it('sends a hidden category to the full shop', async () => {
    fetchCatalog.mockResolvedValue([listing(bracelet)]);
    open('/shop/vastu-paintings');
    expect(await screen.findByRole('heading', { level: 1, name: 'All Products' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: bracelet.name })).toBeInTheDocument();
  });
  it('keeps the whole catalog when Shopify fails', async () => {
    fetchCatalog.mockRejectedValue(new Error('down'));
    const { result } = renderHook(() => useListedProducts(), { wrapper: ({ children }) => wrap(children) });
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.products).toEqual(products);
    expect(result.current.categories).toHaveLength(2);
  });
});

describe('when Shopify fails', () => {
  it('the shop settles on the full list instead of returning to the skeleton', async () => {
    fetchCatalog.mockRejectedValue(new Error('down'));
    open('/shop');
    expect(await screen.findByRole('heading', { name: bracelet.name })).toBeInTheDocument();
    await new Promise(resolve => setTimeout(resolve, 200));
    expect(screen.getByRole('heading', { name: bracelet.name })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading products' })).not.toBeInTheDocument();
  });
  it('a product page offers Retry, and Retry recovers', async () => {
    fetchCatalog.mockRejectedValue(new Error('down'));
    open(`/product/${bracelet.id}`);
    const retry = await screen.findByRole('button', { name: 'Retry' });
    fetchCatalog.mockResolvedValue([listing(bracelet)]);
    fireEvent.click(retry);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 1, name: bracelet.name })).toBeInTheDocument();
  });
});

describe('direct links and history', () => {
  it('a hidden product shows "Product not available" with a shop link', async () => {
    fetchCatalog.mockResolvedValue([listing(bracelet)]);
    open(`/product/${hidden.id}`);
    expect(screen.queryByText(hidden.name)).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Product not available' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to Shop' })).toHaveAttribute('href', '/shop');
  });
  it('recently viewed leaves out hidden products', async () => {
    localStorage.setItem('ankshaastra_recently_viewed', JSON.stringify([hidden.id, bracelet.id]));
    fetchCatalog.mockResolvedValue([listing(bracelet)]);
    const { result } = renderHook(() => useRecentlyViewed(), { wrapper: ({ children }) => wrap(children) });
    await waitFor(() => expect(result.current.map(p => p.id)).toEqual([bracelet.id]));
  });
});
