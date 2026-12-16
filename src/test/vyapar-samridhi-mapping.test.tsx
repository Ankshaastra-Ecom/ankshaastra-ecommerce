import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getProductById } from '@/data/products';
import type { ShopifyProduct, ShopifyVariant } from '@/lib/shopify-storefront';

const ACTIVE_ID = 'gid://shopify/Product/15576195399895'; // Vyapar Samridhi Vastu Painting - Business Profits (Active)
const DRAFT_ID = 'gid://shopify/Product/15576197562583'; // ... - Goddess Lakshmi for Wealth & Prosperity (Draft): must never be mapped
const TITLE = 'Vyapar Samridhi Vastu Painting - Business Profits';
const DESC_HTML = '<p>Business Profits painting description from Shopify.</p>';

const { addItem, isInCart, fetchCatalog } = vi.hoisted(() => ({ addItem: vi.fn(), isInCart: vi.fn(() => false), fetchCatalog: vi.fn() }));
vi.mock('@/lib/shopify-storefront', async (orig) => ({ ...(await orig<typeof import('@/lib/shopify-storefront')>()), fetchAllShopifyProducts: fetchCatalog }));
vi.mock('@/context/CartContext', async (orig) => ({ ...(await orig<typeof import('@/context/CartContext')>()), useCart: () => ({ addItem, isInCart, state: { itemCount: 0 } }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/context/WishlistContext', () => ({ useWishlist: () => ({ isInWishlist: () => false, toggleWishlist: vi.fn() }) }));
vi.mock('@/hooks/use-toast', () => ({ toast: vi.fn() }));
vi.mock('@/hooks/use-recently-viewed', () => ({ useRecentlyViewed: () => [] }));
vi.mock('@/components/layout/Header', () => ({ default: () => null }));
vi.mock('@/components/layout/Footer', () => ({ default: () => null }));
vi.mock('@/components/product/ProductReviews', () => ({ default: () => null }));
vi.mock('@/components/product/ImageZoom', () => ({ default: () => null }));
vi.mock('@/components/product/MobileImageCarousel', () => ({ default: () => null }));
vi.mock('@/components/product/StickyAddToCart', () => ({ default: () => null }));
vi.mock('@/components/checkout/PincodeChecker', () => ({ default: () => null }));
vi.mock('@/components/product/DeliveryPolicySummary', () => ({ default: () => null }));
vi.mock('@/components/product/AuthenticityBadge', () => ({ default: () => null }));
vi.mock('@/components/cart/AddToCartAnimation', () => ({ default: () => null }));
vi.mock('@/components/product/VastuPromo', () => ({ VastuBottomSections: () => null }));
vi.mock('@/components/SEO', () => ({ default: () => null }));

const { findShopifyProduct, findVariant, SHOPIFY_PRODUCT_ID_OVERRIDES } = await import('@/lib/shopify-storefront');
const { applyShopifyCommerce } = await import('@/hooks/useShopifyCommerce');
const { default: ProductDetail } = await import('@/pages/ProductDetail');

const local = getProductById('vpt-62')!;
const sizes = local.sizeOptions!;
const frames = local.frameOptions!;

// Shopify-side option values are deliberately written differently from the local labels, to exercise normalisation.
const shopifySize = (i: number) => ['8 x 12', '12x17', '17 X 23 inches', '23 x 33 in', '33x47', '40 x 57 inch'][i];
const shopifyFrame = (id: string) => ({
  rolled: 'Rolled Canvas', 'gallery-wrap': 'Gallery Wrap', 'floating-black': 'Floating Frame - Black', 'floating-white': 'Floating Frame - White',
  'floating-brown': 'Floating Frame - Brown', 'floating-golden': 'Floating Frame - Golden',
} as Record<string, string>)[id];
const variantId = (s: number, f: number) => `gid://shopify/ProductVariant/${s * 10 + f + 100}`;
const priceOf = (s: number, f: number) => 1000 + s * 100 + f * 10;

const variants = (soldOut: [number, number][] = []): ShopifyVariant[] => sizes.flatMap((_, s) => frames.map((fr, f) => ({
  id: variantId(s, f), title: `${shopifySize(s)} / ${shopifyFrame(fr.id)}`, availableForSale: !soldOut.some(([a, b]) => a === s && b === f),
  price: { amount: `${priceOf(s, f)}.0`, currencyCode: 'INR' }, compareAtPrice: null,
  selectedOptions: [{ name: 'Size (Inches)', value: shopifySize(s) }, { name: 'Framing', value: shopifyFrame(fr.id) }],
})));
const active = (soldOut: [number, number][] = []): ShopifyProduct => ({
  id: ACTIVE_ID, handle: 'vyapar-samridhi-vastu-painting', title: TITLE, availableForSale: true, description: 'Business Profits painting description from Shopify.',
  descriptionHtml: DESC_HTML, options: [], variants: variants(soldOut),
});
// The Draft listing is not returned by the Storefront API in production; here it is present to prove it is never chosen.
const draft: ShopifyProduct = { ...active(), id: DRAFT_ID, handle: 'vyapar-samridhi-vastu-painting-goddess-lakshmi-for-wealth-prosperity', title: 'Vyapar Samridhi Vastu Painting - Goddess Lakshmi for Wealth & Prosperity', descriptionHtml: '<p>Lakshmi copy</p>', description: 'Lakshmi copy' };

const page = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/product/vpt-62']}><Routes><Route path="/product/:id" element={<ProductDetail />} /></Routes></MemoryRouter></QueryClientProvider>);
};

beforeEach(() => { window.scrollTo = vi.fn() as unknown as typeof window.scrollTo; vi.clearAllMocks(); isInCart.mockReturnValue(false); addItem.mockResolvedValue(true); fetchCatalog.mockResolvedValue([draft, active()]); });
afterEach(cleanup);

describe('vpt-62 mapping', () => {
  it('is the Vyapar Samridhi page with 6 sizes x 6 frames', () => {
    expect(local.name).toBe('Vyapar Samridhi Vastu Painting');
    expect(sizes.length * frames.length).toBe(36);
  });
  it('is pinned to the Active Business Profits ID, whatever the catalog order, and never to the Draft', () => {
    expect(SHOPIFY_PRODUCT_ID_OVERRIDES[local.name]).toBe(ACTIVE_ID);
    expect(findShopifyProduct(local.name, [draft, active()])?.id).toBe(ACTIVE_ID);
    expect(findShopifyProduct(local.name, [active(), draft])?.id).toBe(ACTIVE_ID);
  });
  it('does not fall back to the Draft or a lookalike handle when the Active product is missing', () => {
    expect(findShopifyProduct(local.name, [draft])).toBeUndefined();
    const unmatched = applyShopifyCommerce(local, [draft]);
    expect(unmatched).toMatchObject({ shopifyMatched: false, inStock: false, shopifyVariantId: undefined, description: '' });
  });
  it('resolves each of the 36 size/frame combinations to its own distinct Shopify variant, price and availability', () => {
    const sp = active();
    const seen = new Set<string>();
    sizes.forEach((size, s) => frames.forEach((frame, f) => {
      const v = findVariant(sp, { size: size.label, frame: frame.name });
      expect(v?.id, `${size.label} / ${frame.name}`).toBe(variantId(s, f));
      seen.add(v!.id);
      const merged = applyShopifyCommerce(local, [draft, sp], v);
      expect(merged).toMatchObject({ name: TITLE, id: 'vpt-62', price: priceOf(s, f), shopifyVariantId: variantId(s, f), inStock: true, descriptionHtml: DESC_HTML });
    }));
    expect(seen.size).toBe(36);
  });
  it('a sold-out variant is unavailable without hiding the other 35', () => {
    const sp = active([[2, 3]]);
    expect(applyShopifyCommerce(local, [sp], findVariant(sp, { size: sizes[2].label, frame: frames[3].name })).inStock).toBe(false);
    expect(applyShopifyCommerce(local, [sp], findVariant(sp, { size: sizes[2].label, frame: frames[2].name })).inStock).toBe(true);
  });
});

describe('vpt-62 page', () => {
  it('shows the full Shopify title and description, In Stock, and keeps the local URL and design', async () => {
    page();
    expect(await screen.findByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    expect(await screen.findByText('Business Profits painting description from Shopify.')).toBeInTheDocument();
    expect(await screen.findByText(/In Stock/)).toBeInTheDocument();
    expect(screen.queryByText('Out of Stock')).not.toBeInTheDocument();
    expect(screen.queryByText(/Lakshmi copy/)).not.toBeInTheDocument();
  });
  it('binds all 36 size/frame selections to the exact Shopify variant in the cart', async () => {
    page();
    await screen.findByRole('heading', { level: 1, name: TITLE });
    const sizeSelect = await screen.findByLabelText(/Select Size/);
    const frameSelect = screen.getByLabelText(/Select Framing/);
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Add to Cart' })[0]).not.toBeDisabled());
    for (let s = 0; s < sizes.length; s++) {
      for (let f = 0; f < frames.length; f++) {
        fireEvent.change(sizeSelect, { target: { value: String(s) } });
        fireEvent.change(frameSelect, { target: { value: frames[f].id } });
        addItem.mockClear();
        await waitFor(() => expect(screen.getAllByText(`₹${priceOf(s, f).toLocaleString('en-IN')}`).length).toBeGreaterThan(0));
        fireEvent.click(screen.getAllByRole('button', { name: 'Add to Cart' })[0]);
        await waitFor(() => expect(addItem).toHaveBeenCalledTimes(1));
        expect(addItem.mock.calls[0][0], `${sizes[s].label} / ${frames[f].name}`).toMatchObject({ shopifyVariantId: variantId(s, f), price: priceOf(s, f), inStock: true });
      }
    }
  });
  it('a failed Shopify request shows an error with Retry, not "Out of Stock", and recovers', async () => {
    fetchCatalog.mockRejectedValue(new Error('network down'));
    page();
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't load live price and availability/i);
    expect(screen.queryByText('Out of Stock')).not.toBeInTheDocument();
    fetchCatalog.mockResolvedValue([draft, active()]);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    expect(await screen.findByText(/In Stock/)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
