import { describe, expect, it, vi } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { onAuthStateChange: vi.fn(), getSession: vi.fn() } } }));
import { buyerIdentityFromUser } from '@/pages/Checkout';

describe('buyer details passed to Shopify', () => {
  it('guests send no personal details', () => expect(buyerIdentityFromUser(null)).toEqual({ countryCode: 'IN' }));
  it('signed-in email users send their email', () => expect(buyerIdentityFromUser({ email: 'a@b.com' })).toEqual({ countryCode: 'IN', email: 'a@b.com' }));
  it('phone-login placeholder email is converted to a phone, never sent as email', () =>
    expect(buyerIdentityFromUser({ email: '9876543210@phone.ankshaastra.in' })).toEqual({ countryCode: 'IN', phone: '+919876543210' }));
});
