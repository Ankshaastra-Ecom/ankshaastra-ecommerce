import { describe, expect, it } from 'vitest';
import { findShopifyProduct, findVariant, normalizeFrame, normalizeSize, parseCart, checkoutUrlFor, toE164, type ShopifyProduct } from '@/lib/shopify-storefront';
import { buildItems } from '@/context/CartContext';

const v = (id: string, size: string, frame: string, price: string, available = true) => ({
  id, title: `${size} / ${frame}`, availableForSale: available, price: { amount: price, currencyCode: 'INR' }, compareAtPrice: null,
  selectedOptions: [{ name: 'Size (Inches)', value: size }, { name: 'Framing', value: frame }],
});
const painting: ShopifyProduct = {
  id: 'p1', handle: 'dhan-varsha-vastu-painting', title: 'Dhan Varsha Vastu Painting', availableForSale: true, description: '', descriptionHtml: '', options: [],
  variants: [v('v1', '8x12', 'Rolled Canvas', '1187.0'), v('v2', '17x12', 'Brown Floating Frame', '5000.0'), v('v3', '17x12', 'Black Floating Frame', '5000.0', false)],
};
const catalog: ShopifyProduct[] = [painting,
  { id: 'p2', handle: 'export-business-booster-vastu-painting-global-trade', title: 'Export Business Booster', availableForSale: true, description: '', descriptionHtml: '', options: [], variants: [] },
  { id: 'p3', handle: 'pyrite-bracelet', title: 'Pyrite Bracelet', availableForSale: true, description: '', descriptionHtml: '', options: [], variants: [{ ...v('v9', '', '', '1277.0'), selectedOptions: [{ name: 'Title', value: 'Default Title' }] }] },
];

describe('product and variant matching', () => {
  it('matches by handle, title or handle with a subtitle', () => {
    expect(findShopifyProduct('Dhan Varsha Vastu Painting', catalog)?.id).toBe('p1');
    expect(findShopifyProduct('Export Business Booster Vastu Painting', catalog)?.id).toBe('p2');
    expect(findShopifyProduct('Unknown Stone', catalog)).toBeUndefined();
  });
  it('treats 12 x 8 inch and 8x12 as the same size', () => {
    expect(normalizeSize('12 x 8 inch')).toBe(normalizeSize('8x12'));
    expect(normalizeFrame('Gallery Wrap (Pinecone Wood)')).toBe(normalizeFrame('Gallery Wrap'));
  });
  it('picks the exact size and colour variant, with its own availability', () => {
    expect(findVariant(painting, { size: '12 x 17 inch', frame: 'Brown Floating Frame' })?.id).toBe('v2');
    expect(findVariant(painting, { size: '12 x 17 inch', frame: 'Black Floating Frame' })?.availableForSale).toBe(false);
    expect(findVariant(painting, { size: '40 x 57 inch', frame: 'Rolled Canvas' })).toBeUndefined();
  });
  it('uses the single variant of a simple product', () => expect(findVariant(catalog[2], {})?.id).toBe('v9'));
});

const rawCart = {
  id: 'c1', checkoutUrl: 'https://shop.example/cart/c/abc?key=1', totalQuantity: 3,
  cost: { subtotalAmount: { amount: '3554.0', currencyCode: 'INR' }, totalAmount: { amount: '3198.6', currencyCode: 'INR' } },
  discountCodes: [{ code: 'WELCOME10', applicable: true }, { code: 'NOPE', applicable: false }],
  discountAllocations: [],
  lines: { nodes: [{ id: 'l1', quantity: 2, cost: { amountPerQuantity: { amount: '1277.0', currencyCode: 'INR' }, totalAmount: { amount: '2554.0', currencyCode: 'INR' } },
    discountAllocations: [{ discountedAmount: { amount: '355.4', currencyCode: 'INR' } }],
    merchandise: { id: 'v9', title: 'Default Title', availableForSale: true, product: { title: 'Pyrite Bracelet', handle: 'pyrite-bracelet' } } }] },
};

describe('cart', () => {
  it('uses Shopify totals and discount applicability', () => {
    const c = parseCart(rawCart)!;
    expect(c.total.amount).toBe('3198.6');
    expect(c.discountTotal).toBeCloseTo(355.4);
    expect(c.discountCodes.find(d => d.code === 'NOPE')?.applicable).toBe(false);
  });
  it('returns null for an expired cart', () => expect(parseCart(null)).toBeNull());
  it('builds items with Shopify prices, not local ones', () => {
    const items = buildItems(parseCart(rawCart), { v9: { id: 'brc-1', name: 'Local', price: 999, image: 'x.jpg' } as any });
    expect(items[0].product.id).toBe('brc-1');
    expect(items[0].product.price).toBe(1277);
    expect(items[0].quantity).toBe(2);
  });
  it('keeps the checkout URL and adds only the channel parameter', () => {
    const u = new URL(checkoutUrlFor(rawCart.checkoutUrl));
    expect(u.searchParams.get('key')).toBe('1');
    expect(u.searchParams.get('channel')).toBe('online_store');
  });
  it('formats Indian phone numbers for Shopify', () => {
    expect(toE164('98765 43210')).toBe('+919876543210');
    expect(toE164('abc')).toBeUndefined();
  });
});
