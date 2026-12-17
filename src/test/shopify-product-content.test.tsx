import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getProductById } from '@/data/products';
import type { ShopifyProduct, ShopifyVariant } from '@/lib/shopify-storefront';

const ACTIVE_ID = 'gid://shopify/Product/15576195399895';
const TITLE = 'Vyapar Samridhi Vastu Painting - Business Profits';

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

const content = await import('@/lib/product-content');
const { PRODUCT_CONTENT_STALE_MS } = await import('@/hooks/useShopifyProductContent');
const { RichText } = await import('@/components/product/ProductExtraContent');
const { sanitizeShopifyDescription } = await import('@/lib/shopify-description');
const { default: ProductDetail } = await import('@/pages/ProductDetail');

const local = getProductById('vpt-62')!;
const shopifySize = (i: number) => ['8 x 12', '12x17', '17 X 23 inches', '23 x 33 in', '33x47', '40 x 57 inch'][i];
const shopifyFrame = (id: string) => ({ rolled: 'Rolled Canvas', 'gallery-wrap': 'Gallery Wrap', 'floating-black': 'Floating Frame - Black', 'floating-white': 'Floating Frame - White', 'floating-brown': 'Floating Frame - Brown', 'floating-golden': 'Floating Frame - Golden' } as Record<string, string>)[id];
const variantsFor = (p: NonNullable<typeof local>): ShopifyVariant[] => p.sizeOptions!.flatMap((_, s) => p.frameOptions!.map((fr, f) => ({
  id: `gid://v/${p.id}-${s}-${f}`, title: `${shopifySize(s)} / ${shopifyFrame(fr.id)}`, availableForSale: true, price: { amount: `${1000 + s * 100 + f * 10}.0`, currencyCode: 'INR' }, compareAtPrice: null,
  selectedOptions: [{ name: 'Size (Inches)', value: shopifySize(s) }, { name: 'Framing', value: shopifyFrame(fr.id) }],
})));
const shopifyProduct = (p: NonNullable<typeof local>, over: Partial<ShopifyProduct>): ShopifyProduct => ({
  id: 'x', handle: 'x', title: 'x', availableForSale: true, description: 'Catalog description', descriptionHtml: '<p>Catalog description</p>', options: [], variants: variantsFor(p), ...over,
});
const vyapar = shopifyProduct(local, { id: ACTIVE_ID, handle: 'vyapar-samridhi-vastu-painting', title: TITLE });

// ---- fake Shopify product-content endpoint (Storefront API) -------------------------------------------------------
type Fields = Record<string, { type: string; value: string }>;
let live: { descriptionHtml: string; fields: Fields };
let failContent = false;
const contentCalls = () => (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.filter(c => String(JSON.parse(c[1].body).query).includes('ProductContent'));
const text = (value: string) => ({ type: 'single_line_text_field', value });
const rich = (obj: unknown) => ({ type: 'rich_text_field', value: JSON.stringify(obj) });
const para = (t: string, extra: object = {}) => ({ type: 'paragraph', children: [{ type: 'text', value: t, ...extra }] });
const doc = (...children: unknown[]) => ({ type: 'root', children });

beforeEach(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  vi.clearAllMocks(); isInCart.mockReturnValue(false); addItem.mockResolvedValue(true); failContent = false;
  fetchCatalog.mockResolvedValue([vyapar]);
  live = { descriptionHtml: '<p>Live Shopify description.</p>', fields: {} };
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init: { body: string }) => {
    const { query, variables } = JSON.parse(init.body);
    if (!String(query).includes('ProductContent')) throw new Error('unexpected Storefront request: ' + query.slice(0, 40));
    if (failContent) return { ok: false, status: 500, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ data: { node: { id: variables.id, handle: 'vyapar-samridhi-vastu-painting', description: '', descriptionHtml: live.descriptionHtml,
      // Shopify returns one entry per requested identifier, null where the field is empty or not exposed to the Storefront API.
      metafields: content.CONTENT_KEYS.map(k => live.fields[k] ? { namespace: 'custom', key: k, ...live.fields[k] } : null) } } }) };
  }));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const page = (id = 'vpt-62', client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) => ({
  client,
  ...render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[`/product/${id}`]}><Routes><Route path="/product/:id" element={<ProductDetail />} /></Routes></MemoryRouter></QueryClientProvider>),
});

describe('query scope', () => {
  it('asks Shopify only for description and the 22 content metafields, never commerce data', () => {
    const q = content.PRODUCT_CONTENT_QUERY;
    expect(content.CONTENT_KEYS).toHaveLength(22);
    expect(content.CONTENT_KEYS.length).toBeLessThanOrEqual(25); // Storefront API limit per metafields(identifiers:)
    for (const k of content.CONTENT_KEYS) expect(q).toContain(`key: "${k}"`);
    expect(q).not.toMatch(/price|compareAt|variants|images|featuredImage|availableForSale|totalInventory|quantity|status|cart|checkout|tax|hsn/i);
  });
  it('lists exactly the existing fields and the seven new rich-text fields', () => {
    expect(content.RICH_SECTIONS.map(s => s.key)).toEqual(['benefits', 'symbolism', 'how_to_place', 'best_day_to_hang', 'product_specifications', 'disclaimer', 'packaging']);
    expect(content.LEGACY_KEYS).toEqual(expect.arrayContaining(['benefit_tag_1', 'benefit_tag_2', 'faq_1_question', 'faq_5_answer', 'how_to_hang', 'how_to_hang_formatted', 'specs_table']));
  });
});

describe('product page renders Shopify content', () => {
  it('shows the live description, benefit tags and one accordion row per populated field, in plain Shopify order', async () => {
    live.fields = {
      benefit_tag_1: text('Supports Business Profits'), benefit_tag_2: text('Enhances Vastu Energy'),
      faq_1_question: text('Which direction is best?'), faq_1_answer: text('Hang it on the North-East wall.'),
      how_to_hang_formatted: text('Gallery Wrap Canvas\nNo additional hooks required. Fix two nails and hang it.\nFloating Frame\nPre-attached hooks are included.'),
      symbolism: rich(doc(para('Lotus ', { bold: true }), { type: 'list', listType: 'unordered', children: [{ type: 'list-item', children: [{ type: 'text', value: 'Purity and prosperity' }] }] })),
    };
    page();
    expect(await screen.findByText('Live Shopify description.')).toBeInTheDocument();
    const tags = await screen.findByRole('list', { name: 'Key benefits' });
    expect(within(tags).getAllByRole('listitem').map(li => li.textContent)).toEqual(['Supports Business Profits', 'Enhances Vastu Energy']);
    const titles = (await screen.findAllByRole('button', { name: /Symbolism|How to Hang|Frequently Asked Questions|Specifications|Benefits|Packaging|Disclaimer/ })).map(b => b.textContent);
    expect(titles).toEqual(['Symbolism', 'How to Hang', 'Frequently Asked Questions']);
    fireEvent.click(screen.getByRole('button', { name: 'How to Hang' }));
    expect(await screen.findByRole('heading', { name: 'Gallery Wrap Canvas' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Floating Frame' })).toBeInTheDocument();
    expect(screen.getByText('Pre-attached hooks are included.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Frequently Asked Questions' }));
    expect(await screen.findByText('Which direction is best?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Symbolism' }));
    expect(await screen.findByText('Purity and prosperity')).toBeInTheDocument();
    expect(screen.getByText('Lotus').tagName).toBe('STRONG'); // rich-text bold kept, rendered as an element, not injected HTML
  });
  it('renders the legacy "Specification" text as a table of rows, and hides it when the new rich Product Specifications exists', async () => {
    live.fields = { specs_table: text('Crystal Type: Pyrite | Bead Size: 8 mm | Fit Type: Stretchable elastic fit') };
    const first = page();
    expect(await screen.findByRole('button', { name: 'Specifications' })).toHaveAttribute('aria-expanded', 'true'); // first row opens by default
    const dts = (await screen.findAllByText(/Crystal Type|Bead Size|Fit Type/)).map(e => e.tagName);
    expect(dts).toEqual(['DT', 'DT', 'DT']);
    expect(screen.getByText('8 mm').tagName).toBe('DD');
    first.unmount();
    live.fields = { specs_table: text('Crystal Type: Pyrite'), product_specifications: rich(doc(para('Canvas: 380 GSM'))) };
    page('vpt-62', new QueryClient({ defaultOptions: { queries: { retry: false } } }));
    expect(await screen.findByRole('button', { name: 'Product Specifications' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Specifications' })).not.toBeInTheDocument();
  });
  it('does not repeat a section the Shopify description already has as a heading', async () => {
    live.descriptionHtml = '<p>Intro.</p><h3>Symbolism</h3><p>From the description body.</p>';
    live.fields = { symbolism: rich(doc(para('From the metafield.'))) };
    page();
    expect(await screen.findAllByRole('button', { name: 'Symbolism' })).toHaveLength(1);
    expect(await screen.findByText('From the description body.')).toBeInTheDocument();
    expect(screen.queryByText('From the metafield.')).not.toBeInTheDocument();
  });
  it('shows nothing extra, and no static text, when Shopify returns no content fields (empty or not exposed to the Storefront API)', async () => {
    page();
    expect(await screen.findByText('Live Shopify description.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Key benefits' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Symbolism|How to Hang|Frequently|Specifications|Benefits|Packaging|Disclaimer/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Lotus|Gajalakshmi|Goddess Lakshmi/)).not.toBeInTheDocument(); // old local marketing copy never reappears
  });
  it('keeps the catalog description and shows no extra sections if the live content request fails', async () => {
    failContent = true;
    page();
    expect(await screen.findByText('Catalog description')).toBeInTheDocument();
    await waitFor(() => expect(contentCalls().length).toBeGreaterThan(0));
    expect(screen.queryByRole('button', { name: /Symbolism|How to Hang|Frequently/ })).not.toBeInTheDocument();
  });
  it('leaves price, availability and the cart variant exactly as the catalog supplies them', async () => {
    live.fields = { benefit_tag_1: text('Supports Business Profits'), faq_1_question: text('Q?'), faq_1_answer: text('A.') };
    page();
    await screen.findByRole('list', { name: 'Key benefits' });
    expect(screen.queryByText('Out of Stock')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Add to Cart' })[0]).not.toBeDisabled());
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to Cart' })[0]);
    await waitFor(() => expect(addItem).toHaveBeenCalled());
    expect(addItem.mock.calls[0][0]).toMatchObject({ shopifyVariantId: 'gid://v/vpt-62-0-0', price: 1000, inStock: true }); // lowest-priced 12x8 Rolled Canvas
  });
});

describe('mapping gate', () => {
  it('requests extra content only for the pinned Active ID or an exact handle, never for a name-prefix match', async () => {
    const swastikLocal = getProductById('vpt-69')!;
    fetchCatalog.mockResolvedValue([shopifyProduct(swastikLocal, { id: 'gid://shopify/Product/777', handle: 'sacred-swastik-auspicious-entry', title: 'Sacred Swastik - Auspicious Entry' })]);
    page('vpt-69');
    expect(await screen.findByText('Catalog description')).toBeInTheDocument(); // still matched for price/title as before
    expect(contentCalls()).toHaveLength(0);

    expect(content.isVerifiedContentMatch('Vyapar Samridhi Vastu Painting', { id: ACTIVE_ID, handle: 'whatever' })).toBe(true);
    expect(content.isVerifiedContentMatch('Vyapar Samridhi Vastu Painting', { id: 'gid://shopify/Product/15576197562583', handle: 'vyapar-samridhi-vastu-painting' })).toBe(false); // Draft ID
    expect(content.isVerifiedContentMatch('Pyrite Bracelet', { id: 'g', handle: 'pyrite-bracelet' })).toBe(true);
    expect(content.isVerifiedContentMatch('Sacred Swastik Vastu Painting', { id: 'g', handle: 'sacred-swastik-auspicious-entry' })).toBe(false);
  });
});

describe('refresh after a Shopify edit (no code change, no CSV import)', () => {
  it('shows an edited description and metafields after the stale window, on the next focus', async () => {
    live.descriptionHtml = '<p>Old description.</p>';
    live.fields = { benefit_tag_1: text('Old tag') };
    page();
    expect(await screen.findByText('Old description.')).toBeInTheDocument();
    expect(await screen.findByText('Old tag')).toBeInTheDocument();
    expect(contentCalls()).toHaveLength(1);

    // Someone edits the product in Shopify admin.
    live.descriptionHtml = '<p>New description.</p>';
    live.fields = { benefit_tag_1: text('New tag'), faq_1_question: text('New question?'), faq_1_answer: text('New answer.') };

    // Within the stale window a refocus does not refetch...
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + PRODUCT_CONTENT_STALE_MS - 5_000);
    window.dispatchEvent(new Event('visibilitychange'));
    await new Promise(r => setTimeout(r, 30));
    expect(contentCalls()).toHaveLength(1);
    expect(screen.getByText('Old description.')).toBeInTheDocument();

    // ...after it, the next focus does, and the page updates by itself.
    vi.setSystemTime(Date.now() + 10_000);
    window.dispatchEvent(new Event('visibilitychange'));
    // React Query checks staleness asynchronously after a focus event, so keep the advanced clock until it has done so.
    await new Promise(r => setTimeout(r, 50));
    vi.useRealTimers();
    expect(await screen.findByText('New description.')).toBeInTheDocument();
    expect(await screen.findByText('New tag')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Frequently Asked Questions' })).toBeInTheDocument();
    expect(screen.queryByText('Old description.')).not.toBeInTheDocument();
    expect(contentCalls()).toHaveLength(2);
  });
  it('a fresh page load always fetches current content (nothing is persisted between visits)', async () => {
    live.descriptionHtml = '<p>Version one.</p>';
    const a = page(); expect(await screen.findByText('Version one.')).toBeInTheDocument(); a.unmount();
    live.descriptionHtml = '<p>Version two.</p>';
    page('vpt-62', new QueryClient({ defaultOptions: { queries: { retry: false } } }));
    expect(await screen.findByText('Version two.')).toBeInTheDocument();
  });
  it('documents the refresh window', () => { expect(PRODUCT_CONTENT_STALE_MS).toBe(60_000); });
});

describe('safe rendering and parsing', () => {
  it('draws only known rich-text nodes; unsafe links and scripts never become live markup', () => {
    const value = JSON.stringify(doc(
      { type: 'paragraph', children: [{ type: 'link', url: 'javascript:alert(1)', children: [{ type: 'text', value: 'bad link' }] }, { type: 'text', value: ' <img src=x onerror=alert(1)>' }] },
      { type: 'paragraph', children: [{ type: 'link', url: 'https://ankshaastra.in/policies', children: [{ type: 'text', value: 'good link' }] }] },
      { type: 'mystery', children: [{ type: 'text', value: 'kept as text' }] },
    ));
    const { container } = render(<RichText value={value} />);
    expect(container.querySelector('a[href^="javascript"]')).toBeNull();
    expect(container.querySelector('img, script')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror=alert(1)>'); // shown as inert text
    expect(screen.getByText('good link').closest('a')).toHaveAttribute('href', 'https://ankshaastra.in/policies');
    expect(container).toHaveTextContent('kept as text');
  });
  it('ignores malformed rich-text JSON', () => {
    expect(content.parseRichText('not json')).toBeNull();
    expect(content.parseRichText('{"type":"paragraph"}')).toBeNull();
    expect(content.fieldText({ type: 'rich_text_field', value: '{bad' })).toBe('');
  });
  it('parses specification rows only when every segment is "Label: value"', () => {
    expect(content.parseSpecification('Crystal Type: Pyrite | Bead Size: 8 mm | Bracelet Length: 22 cm (approx)')).toEqual([
      { label: 'Crystal Type', value: 'Pyrite' }, { label: 'Bead Size', value: '8 mm' }, { label: 'Bracelet Length', value: '22 cm (approx)' }]);
    expect(content.parseSpecification('Pure copper yantra, hand finished')).toBeNull();
    expect(content.parseSpecification('')).toBeNull();
  });
  it('splits How to Hang into sub-headings and sentences', () => {
    expect(content.howToHangBlocks('Gallery Wrap Canvas\nNo additional hooks required. Simply fix two nails.\n\nFloating Frame\nComes with hooks.')).toEqual([
      { kind: 'heading', text: 'Gallery Wrap Canvas' }, { kind: 'text', text: 'No additional hooks required. Simply fix two nails.' }, { kind: 'heading', text: 'Floating Frame' }, { kind: 'text', text: 'Comes with hooks.' }]);
  });
  it('strips scripts, event handlers, inline styles and pasted class names from a Shopify description', () => {
    const out = sanitizeShopifyDescription('<p class="hover:entity-accent inline cursor-pointer" style="color:red">Hi <strong class="x">there</strong></p><script>alert(1)</script><img src=x onerror=alert(1)>');
    expect(out).not.toMatch(/class=|style=|script|onerror/);
    expect(out).toContain('<strong>there</strong>');
  });
});
