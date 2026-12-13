import { describe, expect, it } from 'vitest';
import { getProductById, type PaintingFrameId } from '@/data/products';
import { getPaintingCartProduct } from './painting-selection';

describe('separate floating-frame colors', () => {
  const painting = getProductById('vpt-61')!;
  it.each([
    ['floating-black', 'Black Floating Frame'],
    ['floating-white', 'White Floating Frame'],
    ['floating-brown', 'Brown Floating Frame'],
  ] as [PaintingFrameId, string][])('keeps %s in the cart name at the approved price', (frame, name) => {
    const item = getPaintingCartProduct(painting, 2, frame);
    expect(item.name).toBe(`Dhan Varsha Vastu Painting — 17 x 23 inch, ${name}`);
    expect(item.price).toBe(7577);
  });
  it('creates distinct cart lines for black, white and brown of the same size', () => {
    const items = (['floating-black', 'floating-white', 'floating-brown'] as PaintingFrameId[])
      .map(frame => getPaintingCartProduct(painting, 2, frame));
    expect(new Set(items.map(item => item.id)).size).toBe(3);
  });
  it('keeps golden on its separate price tier', () => {
    expect(getPaintingCartProduct(painting, 2, 'floating-golden').price).toBe(7847);
  });
});