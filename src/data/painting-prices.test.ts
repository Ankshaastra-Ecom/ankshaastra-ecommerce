import { describe, expect, it } from 'vitest';
import { products, type PaintingFrameId } from './products';

// Expected INR amounts transcribed from the owner's price screenshots.
const prosperity = [
  [2897, 3257, 4067, 5327, 7757, 9197],
  [3437, 3977, 5057, 6407, 10187, 14237],
  [4697, 5687, 7577, 9377, 18017, 22787],
  [4697, 5687, 7847, 9647, 18287, 23057],
];
const growth = [
  [2807, 3167, 3887, 5057, 7307, 8657],
  [3347, 3797, 4787, 6047, 9557, 13337],
  [4427, 5327, 7127, 8747, 16937, 21437],
  [4427, 5327, 7397, 9017, 17207, 21707],
];
const vidya = [
  [2627, 2987, 3707, 4697, 6767, 8027],
  [3167, 3617, 4517, 5597, 8837, 12347],
  [4157, 4967, 6587, 8117, 15677, 19817],
  [4157, 4967, 6857, 8387, 15947, 20087],
];
const frames: { frame: PaintingFrameId; tier: number }[] = [
  { frame: 'rolled', tier: 0 }, { frame: 'gallery-wrap', tier: 1 },
  { frame: 'floating-black', tier: 2 }, { frame: 'floating-white', tier: 2 },
  { frame: 'floating-brown', tier: 2 }, { frame: 'floating-golden', tier: 3 },
];
const artworks = [
  { name: 'Dhan Varsha Vastu Painting', prices: prosperity },
  { name: 'Vyapar Samridhi Vastu Painting', prices: prosperity },
  { name: 'Manokamna Siddhi Vastu Painting', prices: growth },
  { name: 'Vidya Siddhi Vastu Painting', prices: vidya },
  { name: 'Vijay Gati Red Vastu Painting', prices: growth },
  { name: 'Vijay Gati White Vastu Painting', prices: growth },
  { name: 'Shree Yantra & Blooming Lotus Vastu Painting', prices: prosperity },
  { name: 'Sacred Swastik Vastu Painting', prices: [
    [2717, 3077, 3797, 4787, 6947, 8297],
    [3257, 3707, 4607, 5777, 9107, 12707],
    [4247, 5147, 6767, 8387, 16127, 20447],
    [4247, 5147, 7037, 8657, 16397, 20717],
  ] },
  { name: 'Export Business Booster Vastu Painting', prices: [
    [2987, 3437, 4337, 5687, 8387, 10007],
    [3617, 4247, 5507, 7037, 11087, 15407],
    [5057, 6137, 8207, 10187, 19637, 24767],
    [5057, 6137, 8477, 10457, 19907, 25037],
  ] },
];

describe.each(artworks)('$name screenshot-approved prices', ({ name, prices }) => {
  const product = products.find(p => p.name === name)!;
  it('uses the smallest rolled canvas price for catalog listings', () => {
    expect(product.price).toBe(prices[0][0]);
  });
  it.each(frames.map(({ frame, tier }) => ({ frame, expected: prices[tier] })))(
    'charges the approved $frame price at every size', ({ frame, expected }) => {
      expect(product.sizeOptions?.map(size => size.prices[frame])).toEqual(expected);
      expect(product.frameOptions?.some(option => option.id === frame)).toBe(true);
    },
  );
});