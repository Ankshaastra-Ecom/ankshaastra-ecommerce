import type { CartItem } from '@/context/CartContext';

export function getQuantityOffer(items: CartItem[]) {
  const eligible = items.filter(i => i.product.category === 'crystals' && /bracelet/i.test(i.product.name));
  const quantity = eligible.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = eligible.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const rate = quantity >= 3 ? 25 : quantity >= 2 ? 20 : 0;
  return { quantity, rate, discount: Math.round(subtotal * rate / 100) };
}

export function getOrderSavings(items: CartItem[], couponDiscount = 0, prepaid = false) {
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const quantityOffer = getQuantityOffer(items);
  const coupon = Math.max(0, Math.round(couponDiscount));
  const discount = Math.min(subtotal, Math.max(quantityOffer.discount, coupon));
  const prepaidDiscount = prepaid ? Math.round((subtotal - discount) * 0.02) : 0;
  return { subtotal, discount: discount + prepaidDiscount, baseDiscount: discount, prepaidDiscount, total: Math.max(0, subtotal - discount - prepaidDiscount), quantityOffer, label: quantityOffer.discount >= coupon && quantityOffer.discount > 0 ? `Bracelet offer (${quantityOffer.rate}%)` : 'Coupon discount' };
}

export function isFirstOrderEligible(signedIn: boolean, orderCount: number | null, lookupFailed = false) { return signedIn && !lookupFailed && orderCount === 0; }
