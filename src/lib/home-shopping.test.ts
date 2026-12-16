import { describe, expect, it } from 'vitest';
import { getHomeProducts, homeCategories } from './home-shopping';
import type { Product } from '@/data/products';
const product = (id: string, category: string, bestSeller = false, comingSoon = false) => ({ id, category, bestSeller, comingSoon } as Product);

describe('homepage shopping selection', () => {
  it('starts with four best sellers across all categories', () => {
    const catalog = [product('ordinary', 'rudraksha'), product('r', 'rudraksha', true), product('c', 'crystals', true), product('v', 'vastu-paintings', true), product('m', 'mala', true), product('extra', 'crystals', true)];
    expect(getHomeProducts(catalog, 'all').map(p => p.id)).toEqual(['r', 'c', 'v', 'm']);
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
