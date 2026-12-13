import { expect, it } from 'vitest';
import { DOMESTIC_DELIVERY, isValidIndianPincode } from './delivery';
it('uses the approved domestic delivery estimate', () => expect(DOMESTIC_DELIVERY).toBe('7–15 days after dispatch'));
it('validates a six-digit Indian PIN format without claiming courier availability', () => { expect(isValidIndianPincode('110001')).toBe(true); expect(isValidIndianPincode('012345')).toBe(false); expect(isValidIndianPincode('12345')).toBe(false); });
