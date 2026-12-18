export const DOMESTIC_DELIVERY = '3–5 days after dispatch';
/** Shown wherever the delivery estimate appears, so made-to-order pieces are not promised the standard time. */
export const CUSTOM_ORDER_NOTE = 'Vastu paintings and other custom pieces are handmade to order, so they take longer to reach you.';
export function isValidIndianPincode(pincode: string) { return /^[1-9]\d{5}$/.test(pincode); }
