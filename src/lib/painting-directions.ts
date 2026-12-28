import type { Product } from '@/data/products';

export const paintingDirections = [
  { id: 'North', short: 'N' },
  { id: 'North-East', short: 'NE' },
  { id: 'East', short: 'E' },
  { id: 'South-East', short: 'SE' },
  { id: 'South', short: 'S' },
  { id: 'South-West', short: 'SW' },
  { id: 'West', short: 'W' },
  { id: 'North-West', short: 'NW' },
] as const;

export type PaintingDirection = typeof paintingDirections[number]['id'];

export function paintingsForDirection(paintings: Product[], direction: string): Product[] {
  if (direction === 'all') return paintings;
  return paintings.filter(p =>
    (p.specifications?.['Best Direction'] || '').split(',').map(d => d.trim()).includes(direction)
  );
}