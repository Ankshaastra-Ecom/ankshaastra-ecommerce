import { describe, expect, it } from 'vitest';
import { categories, products } from '@/data/products';
import { resolvePaintingSelection } from '@/lib/painting-default-variant';

describe('painting-first storefront catalog', () => {
  it('offers only paintings and crystal bracelets without changing retained product IDs', () => {
    expect(categories.map(c => c.id).sort()).toEqual(['crystals', 'vastu-paintings']);
    expect(products.length).toBeGreaterThan(10);
    expect(products.every(p => p.category === 'vastu-paintings' || (p.category === 'crystals' && /bracelet/i.test(p.name)))).toBe(true);
    expect(products.find(p => p.name === 'Dhan Varsha Vastu Painting')?.id).toBe('vpt-61');
    expect(products.some(p => p.category === 'crystals')).toBe(true);
  });

  it('removes the first two sizes and frames from every painting and defaults to black', () => {
    for (const painting of products.filter(p => p.category === 'vastu-paintings')) {
      expect(painting.sizeOptions).toHaveLength(4);
      expect(painting.sizeOptions![0].label.match(/\d+/g)?.map(Number).sort((a,b) => a-b)).toEqual([17, 23]);
      expect(painting.frameOptions?.map(f => f.id)).toEqual(['floating-black', 'floating-white', 'floating-brown', 'floating-golden']);
      expect(resolvePaintingSelection(painting, undefined)).toMatchObject({ sizeIndex: 0, frameId: 'floating-black' });
    }
  });
});