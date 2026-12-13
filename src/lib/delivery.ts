export const DOMESTIC_DELIVERY = '7–15 days after dispatch';
export function isValidIndianPincode(pincode: string) { return /^[1-9]\d{5}$/.test(pincode); }
