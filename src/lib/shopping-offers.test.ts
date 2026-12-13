import { describe, expect, it } from 'vitest';
import { getOrderSavings, getQuantityOffer, isFirstOrderEligible } from './shopping-offers';
import type { CartItem } from '@/context/CartContext';
const item = (category: string, price: number, quantity: number, name = 'Crystal Bracelet') => ({ product: { id: category, category, name, price }, quantity } as CartItem);
describe('approved shopping offers', () => {
  it('does not discount a single bracelet', () => expect(getQuantityOffer([item('crystals', 834, 1)]).discount).toBe(0));
  it('discounts two bracelets by 20%', () => expect(getQuantityOffer([item('crystals', 834, 2)]).discount).toBe(334));
  it('discounts three bracelets by 25%', () => expect(getQuantityOffer([item('crystals', 834, 3)]).discount).toBe(626));
  it('does not count other products toward bracelet tiers', () => expect(getQuantityOffer([item('crystals', 834, 1), item('mala', 500, 2, 'Mala')]).discount).toBe(0));
  it('does not discount paintings or malas', () => expect(getQuantityOffer([item('vastu-paintings', 1000, 3, 'Painting'), item('mala', 500, 3, 'Mala')]).discount).toBe(0));
  it('uses the larger offer rather than stacking', () => expect(getOrderSavings([item('crystals', 1000, 2)], 500).discount).toBe(500));
  it('uses the bracelet offer when larger', () => expect(getOrderSavings([item('crystals', 1000, 2)], 200).discount).toBe(400));
  it('takes extra prepaid 2% after eligible savings', () => expect(getOrderSavings([item('crystals', 1000, 2)], 200, true)).toMatchObject({ baseDiscount: 400, prepaidDiscount: 32, total: 1568 }));
  it('never discounts cash on delivery by 2%', () => expect(getOrderSavings([item('crystals', 1000, 1)], 0, false).total).toBe(1000));
  it('never makes the total negative', () => expect(getOrderSavings([item('crystals', 1000, 1)], 5000, true).total).toBe(0));
});

it("requires a verified signed-in first order", () => { expect(isFirstOrderEligible(true, 0)).toBe(true); expect(isFirstOrderEligible(true, 1)).toBe(false); expect(isFirstOrderEligible(false, 0)).toBe(false); expect(isFirstOrderEligible(true, null)).toBe(false); expect(isFirstOrderEligible(true, 0, true)).toBe(false); });
