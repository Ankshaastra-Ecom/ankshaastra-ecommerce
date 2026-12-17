/**
 * OPT-IN, READ-ONLY diagnostic: which content metafields does Shopify's Storefront API actually return for each product?
 * Skipped by default (no network in CI). Run it yourself:
 *
 *   LIVE_SHOPIFY=1 npx vitest run src/test/live-shopify-content.test.ts
 *
 * It only reads, through the public Storefront token the site already uses. It changes nothing in Shopify.
 *
 * Reading the result: the Storefront API returns null both when a metafield is EMPTY on a product and when its definition is
 * NOT EXPOSED to the Storefront API, so it cannot tell the two apart. A field that comes back for no product at all is
 * therefore either empty everywhere or not exposed. Check those in Shopify admin: Settings > Custom data > Products >
 * (field) > Access > Storefront API: "Read".
 */
import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { fetchAllShopifyProducts, findShopifyProduct } from '@/lib/shopify-storefront';
import { CONTENT_KEYS, fetchProductContent, isVerifiedContentMatch } from '@/lib/product-content';

describe.skipIf(!process.env.LIVE_SHOPIFY)('live Shopify content metafields (read-only)', () => {
  it('reports which of the content fields come back, per product and per field', async () => {
    const catalog = await fetchAllShopifyProducts();
    const rows: { local: string; handle: string; fields: number; missing: string }[] = [];
    const perField: Record<string, number> = Object.fromEntries(CONTENT_KEYS.map(k => [k, 0]));
    const unverified: string[] = [];

    for (const p of products) {
      const sp = findShopifyProduct(p.name, catalog);
      if (!sp) continue;
      if (!isVerifiedContentMatch(p.name, sp)) { unverified.push(`${p.id} ${p.name} -> ${sp.handle}`); continue; }
      const c = await fetchProductContent(sp.id);
      if (!c) continue;
      for (const k of Object.keys(c.fields)) perField[k] += 1;
      rows.push({ local: p.id, handle: sp.handle, fields: Object.keys(c.fields).length, missing: CONTENT_KEYS.filter(k => !c.fields[k]).join(',') });
    }

    console.table(rows.map(r => ({ local: r.local, handle: r.handle, fieldsReturned: `${r.fields}/${CONTENT_KEYS.length}` })));
    console.table(Object.entries(perField).map(([field, productsWithValue]) => ({ field: `custom.${field}`, productsWithValue, of: rows.length })));
    console.log('NEVER RETURNED for any checked product (empty everywhere, or not exposed to the Storefront API):',
      Object.entries(perField).filter(([, n]) => n === 0).map(([k]) => `custom.${k}`).join(', ') || '(none)');
    console.log('Matched for price/title but NOT an exact mapping, so extra content is not shown:', unverified.join(' | ') || '(none)');
    expect(rows.length).toBeGreaterThan(0);
  }, 120_000);
});
