import { describe, expect, it } from 'vitest';
import { matchesDiscovery, getRitualPairings } from './shop-discovery';
import type { Product } from '@/data/products';
const p = (id: string, category: string, benefits: string[], extra = {}) => ({ id, category, name: id, description: '', benefits, inStock: true, ...extra } as Product);
describe('intention discovery', () => {
  it.each([['prosperity', 'Wealth and prosperity'], ['protection', 'Protection from negativity'], ['peace', 'Peace of mind'], ['focus', 'Focus and concentration']])('matches %s benefits', (intention, benefit) => expect(matchesDiscovery(p('item', 'crystals', [benefit]), '', intention)).toBe(true));
  it('excludes unrelated intentions', () => expect(matchesDiscovery(p('item', 'crystals', ['Peace of mind']), '', 'prosperity')).toBe(false));
  it('searches benefits case insensitively', () => expect(matchesDiscovery(p('item', 'crystals', ['Focus']), 'FOCUS')).toBe(true));
  it('excludes coming soon products', () => expect(matchesDiscovery(p('item', 'crystals', [], { comingSoon: true }))).toBe(false));
  it('pairs bracelets with a mala without unconfigured paintings', () => {
    const main = p('bracelet', 'crystals', ['Peace']);
    expect(getRitualPairings(main, [main, p('mala', 'mala', ['Peace']), p('sized', 'rudraksha', [], { sizeOptions: [{}] })]).map(p => p.id)).toEqual(['mala']);
  });
});
