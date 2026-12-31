import type { Product } from '@/data/products';

export const homeCategories = [
  { id: 'all', label: 'All products' },
  { id: 'vastu-paintings', label: 'Vastu Paintings' },
  { id: 'crystals', label: 'Crystal bracelets' },
] as const;

export function getHomeProducts(catalog: Product[], category: string): Product[] {
  const active = catalog.filter(p => !p.comingSoon);
  const paintings = active.filter(p => p.category === 'vastu-paintings');
  return category === 'all'
    ? (paintings.length ? paintings : active).sort((a, b) => Number(!!b.bestSeller) - Number(!!a.bestSeller)).slice(0, 4)
    : active.filter(p => p.category === category).slice(0, 4);
}
