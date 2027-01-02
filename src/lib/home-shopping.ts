import type { Product } from '@/data/products';

// Editorial collection links use the shop's existing text search, not new commerce collections.
export const paintingCollections = [
  { title: 'Business Cashflow', query: 'Dhan Varsha' },
  { title: 'Study Focus and Concentration', query: 'Vidya Siddhi' },
  { title: 'Business Profits', query: 'Vyapar Samridhi' },
  { title: 'Vastu Inspired Art', query: '' },
] as const;

export function productsForPaintingCollection(catalog: Product[], query: string): Product[] {
  return catalog.filter(p => p.category === 'vastu-paintings' && !p.comingSoon &&
    (!query || (p.editorialName ?? p.name).toLowerCase().includes(query.toLowerCase())));
}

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
