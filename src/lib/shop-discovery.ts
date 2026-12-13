import type { Product } from '@/data/products';

export const intentions = [
  { id: 'prosperity', label: 'Prosperity', description: 'Growth & abundance', pattern: /wealth|prosperity|abundan|business|fortune|money|success/i },
  { id: 'protection', label: 'Protection', description: 'Strength & grounding', pattern: /protect|negativ|shield|courage|fearless|ground/i },
  { id: 'peace', label: 'Peace', description: 'Calm & harmony', pattern: /peace|calm|harmony|stress|balance|meditat|relax/i },
  { id: 'focus', label: 'Focus', description: 'Clarity & learning', pattern: /focus|concentrat|knowledge|wisdom|clarity|stud|intellect/i },
] as const;

export function matchesDiscovery(product: Product, query = '', intention = '') {
  const text = [product.name, product.category, product.description, ...product.benefits].join(' ');
  const purpose = intentions.find(i => i.id === intention);
  return !product.comingSoon && (!query.trim() || text.toLowerCase().includes(query.trim().toLowerCase())) && (!purpose || purpose.pattern.test(text));
}

export function getRitualPairings(product: Product, catalog: Product[]) {
  // Bracelets + malas are intentional pairings, never historical sales claims.
  const categories: Record<string, string[]> = { crystals: ['mala', 'rudraksha'], mala: ['crystals', 'rudraksha'], rudraksha: ['crystals', 'mala'], yantra: ['crystals', 'mala'], 'vastu-paintings': ['yantra', 'crystals'], miscellaneous: ['crystals', 'mala'] };
  return (categories[product.category] || []).flatMap(category => {
    const candidates = catalog.filter(p => p.id !== product.id && p.category === category && p.inStock && !p.comingSoon && !p.sizeOptions?.length);
    const purpose = intentions.find(i => i.pattern.test([product.name, ...product.benefits].join(' ')));
    const match = candidates.find(p => purpose && matchesDiscovery(p, '', purpose.id)) || candidates[0];
    return match ? [match] : [];
  }).slice(0, 2);
}
