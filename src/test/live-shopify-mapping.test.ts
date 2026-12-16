/**
 * OPT-IN, READ-ONLY check of the live Shopify Storefront catalogue against the local Vastu paintings.
 * Skipped by default (no network in CI). Run it yourself:
 *
 *   LIVE_SHOPIFY=1 npx vitest run src/test/live-shopify-mapping.test.ts
 *
 * It only reads products through the same public Storefront token the website already uses. It changes nothing in Shopify.
 * The test report (console output) lists every painting's matched Shopify product, so unmatched or ambiguous pages are visible.
 */
import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { fetchAllShopifyProducts, findShopifyProduct, findVariant, SHOPIFY_PRODUCT_ID_OVERRIDES } from '@/lib/shopify-storefront';

const ACTIVE_VYAPAR = 'gid://shopify/Product/15576195399895';
const DRAFT_VYAPAR = 'gid://shopify/Product/15576197562583';

describe.skipIf(!process.env.LIVE_SHOPIFY)('live Shopify mapping (read-only)', () => {
  it('maps every local painting to exactly one distinct Shopify product with all size/frame variants resolvable', async () => {
    const catalog = await fetchAllShopifyProducts();
    const paintings = products.filter(p => p.sizeOptions?.length);
    const report = paintings.map(p => {
      const sp = findShopifyProduct(p.name, catalog);
      const combos = (p.sizeOptions ?? []).flatMap(s => (p.frameOptions ?? []).map(f => ({ s, f })));
      const resolved = sp ? combos.map(({ s, f }) => findVariant(sp, { size: s.label, frame: f.name })) : [];
      const ids = resolved.filter(Boolean).map(v => v!.id);
      return {
        local: p.id, name: p.name, via: SHOPIFY_PRODUCT_ID_OVERRIDES[p.name] ? 'explicit ID' : 'name/handle',
        shopifyId: sp?.id ?? 'UNMATCHED', shopifyTitle: sp?.title ?? '-', variantsInShopify: sp?.variants.length ?? 0,
        combosExpected: combos.length, combosResolved: ids.length, combosDistinct: new Set(ids).size,
        available: resolved.filter(v => v?.availableForSale).length, hasDescription: !!sp?.descriptionHtml?.trim(),
      };
    });
    console.table(report);

    // Vyapar Samridhi must resolve to the Active listing and the Draft listing must not be what the site uses.
    expect(report.find(r => r.local === 'vpt-62')?.shopifyId).toBe(ACTIVE_VYAPAR);
    expect(catalog.some(p => p.id === DRAFT_VYAPAR)).toBe(false); // Draft products are not exposed through the Storefront API

    // No local painting may be unmatched, share a Shopify product with another painting, or have unresolved/ambiguous variants.
    expect(report.filter(r => r.shopifyId === 'UNMATCHED').map(r => r.local)).toEqual([]);
    const byShopify = new Map<string, string[]>();
    for (const r of report) byShopify.set(r.shopifyId, [...(byShopify.get(r.shopifyId) ?? []), r.local]);
    expect([...byShopify].filter(([, v]) => v.length > 1)).toEqual([]);
    expect(report.filter(r => r.combosResolved !== r.combosExpected || r.combosDistinct !== r.combosExpected).map(r => r.local)).toEqual([]);
  }, 60_000);
});
