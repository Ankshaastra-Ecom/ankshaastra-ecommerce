import { describe, expect, it } from 'vitest';
import type { Product } from '@/data/products';
import { paintingsForDirection } from './painting-directions';

const paintings = [
  { id: 'north', specifications: { 'Best Direction': 'North' } },
  { id: 'both', specifications: { 'Best Direction': 'North, North-East' } },
  { id: 'ne', specifications: { 'Best Direction': 'North-East' } },
  { id: 'unlisted', specifications: {} },
] as Product[];

describe('painting direction discovery', () => {
  it('matches exact listed directions without treating North-East as North', () => {
    expect(paintingsForDirection(paintings, 'North').map(p => p.id)).toEqual(['north', 'both']);
  });
  it('includes multi-direction paintings in each listed direction', () => {
    expect(paintingsForDirection(paintings, 'North-East').map(p => p.id)).toEqual(['both', 'ne']);
  });
  it('does not invent placements where the catalog has none', () => {
    expect(paintingsForDirection(paintings, 'South-West')).toEqual([]);
  });
  it('lets the centre show the complete collection, including unlisted placements', () => {
    expect(paintingsForDirection(paintings, 'all')).toEqual(paintings);
  });
});