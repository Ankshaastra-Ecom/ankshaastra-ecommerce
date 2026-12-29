import { describe, expect, it } from 'vitest';
import { getHomeProducts, homeCategories } from './home-shopping';
import type { Product } from '@/data/products';
const product = (id: string, category: string, bestSeller = false, comingSoon = false) => ({ id, category, bestSeller, comingSoon } as Product);

describe('homepage shopping selection', () => {
  it('starts with four paintings, prioritizing best-selling artworks instead of Rudraksha', () => {
    const catalog = [product('r', 'rudraksha', true), product('v1', 'vastu-paintings'), product('v2', 'vastu-paintings', true), product('v3', 'vastu-paintings', true), product('v4', 'vastu-paintings'), product('extra', 'vastu-paintings'), product('soon', 'vastu-paintings', true, true)];
    expect(getHomeProducts(catalog, 'all').map(p => p.id)).toEqual(['v2', 'v3', 'v1', 'v4']);
  });
  it('lists only products from the selected category', () => {
    expect(getHomeProducts([product('r', 'rudraksha'), product('c', 'crystals')], 'crystals').map(p => p.id)).toEqual(['c']);
  });
  it('does not offer coming-soon products for purchase', () => {
    expect(getHomeProducts([product('soon', 'crystals', true, true)], 'crystals')).toEqual([]);
  });
  it('offers Vastu Paintings between Rudraksh and Crystal bracelets', () => {
    expect(homeCategories.map(c => c.label)).toEqual(['All products', 'Rudraksh', 'Vastu Paintings', 'Crystal bracelets']);
    expect(getHomeProducts([product('r', 'rudraksha'), product('v', 'vastu-paintings')], 'vastu-paintings').map(p => p.id)).toEqual(['v']);
  });
});
