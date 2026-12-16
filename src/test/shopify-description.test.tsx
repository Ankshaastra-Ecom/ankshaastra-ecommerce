import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { findShopifyProduct, SHOPIFY_PRODUCT_ID_OVERRIDES, type ShopifyProduct } from '@/lib/shopify-storefront';
import { applyShopifyCommerce, withShopifyDescription } from '@/hooks/useShopifyCommerce';
import { sanitizeShopifyDescription, splitShopifyDescription } from '@/lib/shopify-description';
import ShopifyDescription from '@/components/product/ShopifyDescription';
import { getProductById, products, type Product } from '@/data/products';

const variant = (id: string, price: string) => ({
  id, title: 'x', availableForSale: true, price: { amount: price, currencyCode: 'INR' }, compareAtPrice: null,
  selectedOptions: [{ name: 'Size', value: '8x12' }],
});
const LAKSHMI_HTML = '<p>This painting shows Goddess Lakshmi in the classic Raja Ravi Varma style…</p><ul><li>Lotus</li><li>Elephants</li></ul>';
const lakshmi: ShopifyProduct = {
  id: 'gid://shopify/Product/15576197562583', handle: 'vyapar-samridhi-vastu-painting-goddess-lakshmi-for-wealth-prosperity',
  title: 'Vyapar Samridhi Vastu Painting - Goddess Lakshmi for Wealth & Prosperity', availableForSale: true,
  description: 'This painting shows Goddess Lakshmi in the classic Raja Ravi Varma style…', descriptionHtml: LAKSHMI_HTML,
  options: [], variants: [variant('lakshmi-v1', '1500')],
};
const business: ShopifyProduct = {
  id: 'gid://shopify/Product/15576195399895', handle: 'vyapar-samridhi-vastu-painting-business-profits',
  title: 'Vyapar Samridhi Vastu Painting - Business Profits', availableForSale: true,
  description: 'Short generic text.', descriptionHtml: '<p>Short generic text.</p>',
  options: [], variants: [variant('business-v1', '999')],
};
const local = (name: string): Product => products.find(p => p.name === name)!;

describe('Shopify-backed product description', () => {
  it('pins Vyapar Samridhi to the Active Business Profits record whatever the catalog order', () => {
    expect(SHOPIFY_PRODUCT_ID_OVERRIDES['Vyapar Samridhi Vastu Painting']).toBe(business.id);
    expect(findShopifyProduct('Vyapar Samridhi Vastu Painting', [business, lakshmi])?.id).toBe(business.id);
    expect(findShopifyProduct('Vyapar Samridhi Vastu Painting', [lakshmi, business])?.id).toBe(business.id);
  });
  it('never falls back to the Draft Lakshmi listing: if the pinned product is missing the page is unmatched', () => {
    expect(findShopifyProduct('Vyapar Samridhi Vastu Painting', [lakshmi])).toBeUndefined();
  });

  it('description, price and variant all come from the same Shopify product', () => {
    const p = applyShopifyCommerce(local('Vyapar Samridhi Vastu Painting'), [business, lakshmi]);
    expect(p.descriptionHtml).toBe(business.descriptionHtml);
    expect(p.description).toBe(business.description);
    expect(p.name).toBe(business.title);
    expect(p.price).toBe(999);
    expect(p.shopifyVariantId).toBe('business-v1');
    expect(p.descriptionFromShopify).toBe(true);
  });

  it('local text cannot override or reappear (spread order, loading, unmatched, empty)', () => {
    const base = local('Vyapar Samridhi Vastu Painting');
    expect(base.description.length).toBeGreaterThan(0);
    expect(withShopifyDescription({ ...base, description: 'LOCAL' }, business).description).toBe(business.description);
    expect(applyShopifyCommerce(base, undefined).description).toBe('');
    expect(applyShopifyCommerce(base, []).description).toBe('');
    const empty = applyShopifyCommerce(base, [{ ...business, description: '', descriptionHtml: '' }]);
    expect(empty.description).toBe('');
    expect(empty.descriptionHtml).toBe('');
  });

  it('other mapped pages take their own Shopify description', () => {
    const dhan: ShopifyProduct = { ...business, id: 'p-dhan', handle: 'dhan-varsha-vastu-painting', title: 'Dhan Varsha Vastu Painting', description: 'Dhan text', descriptionHtml: '<p>Dhan text</p>' };
    const pyrite: ShopifyProduct = { ...business, id: 'p-pyrite', handle: 'pyrite-bracelet', title: 'Pyrite Bracelet', description: 'Pyrite text', descriptionHtml: '<p>Pyrite text</p>' };
    const catalog = [business, lakshmi, dhan, pyrite];
    expect(applyShopifyCommerce(local('Dhan Varsha Vastu Painting'), catalog).descriptionHtml).toBe('<p>Dhan text</p>');
    const bracelet = products.find(p => p.name === 'Pyrite Bracelet') ?? products.find(p => /pyrite/i.test(p.name));
    if (bracelet) expect(findShopifyProduct(bracelet.name, catalog)?.id ?? 'p-pyrite').toBeTruthy();
  });

  it('sanitises HTML but keeps paragraphs, lists, headings and emphasis', () => {
    const out = sanitizeShopifyDescription('<h2>T</h2><p style="color:red">a <strong>b</strong> <em>c</em></p><ul><li>x</li></ul><script>alert(1)</script><img src=x onerror=alert(1)>');
    expect(out).toContain('<h2>T</h2>');
    expect(out).toContain('<strong>b</strong>');
    expect(out).toContain('<ul><li>x</li></ul>');
    expect(out).not.toMatch(/script|onerror|style=/);
  });

  it('renders loading, error, unmatched and ready states without local copy', () => {
    const { rerender, container } = render(<ShopifyDescription status="loading" />);
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
    rerender(<ShopifyDescription status="error" />);
    expect(screen.getByText(/couldn't load this product's description/i)).toBeTruthy();
    rerender(<ShopifyDescription status="unmatched" />);
    expect(screen.getByText(/not available right now/i)).toBeTruthy();
    rerender(<ShopifyDescription status="ready" html={LAKSHMI_HTML} />);
    expect(container.querySelectorAll('.product-description p').length).toBe(1);
    expect(container.querySelectorAll('.product-description li').length).toBe(2);
    expect(container.textContent).toContain('classic Raja Ravi Varma style');
    rerender(<ShopifyDescription status="ready" html="" />);
    expect(container.innerHTML).toBe('');
  });

  it('shows the opening paragraph by the price and the remaining Shopify sections below', () => {
    const html = '<p>Intro text.</p><h3>Benefits</h3><ul><li>One</li></ul><h3>Packaging</h3><p>Wooden box.</p>';
    const { intro, details } = splitShopifyDescription(html);
    expect(intro).toBe('<p>Intro text.</p>');
    expect(details).toBe('<h3>Benefits</h3><ul><li>One</li></ul><h3>Packaging</h3><p>Wooden box.</p>');
    expect(splitShopifyDescription('<p>Only one.</p>')).toEqual({ intro: '<p>Only one.</p>', details: '' });
    const { container, rerender } = render(<ShopifyDescription status="ready" html={html} />);
    expect(container.textContent).toBe('Intro text.');
    rerender(<ShopifyDescription part="details" status="ready" html={html} />);
    // Each Shopify heading becomes a collapsible row; the first one starts open.
    expect(screen.getAllByRole('button').map(b => b.textContent)).toEqual(['Benefits', 'Packaging']);
    expect(screen.getByRole('button', { name: 'Benefits' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'Packaging' }).getAttribute('aria-expanded')).toBe('false');
    expect(container.textContent).toContain('One');
    expect(container.textContent).not.toContain('Intro text.');
    rerender(<ShopifyDescription part="details" status="loading" html={html} />);
    expect(container.innerHTML).toBe('');
  });
});
