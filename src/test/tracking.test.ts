import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CONSENT_KEY, captureAdParams, trackAddToCart, updateConsent, withAdParams } from '@/lib/tracking';

const url = 'https://qn7uc3-xk.myshopify.com/cart/c/abc?key=1';

describe('storefront tracking', () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

  it('carries click ids to checkout without overwriting existing parameters', () => {
    captureAdParams('?gclid=G1&fbclid=F1&utm_source=google&key=evil&email=a@b.c');
    const u = new URL(withAdParams(url));
    expect([u.searchParams.get('gclid'), u.searchParams.get('fbclid'), u.searchParams.get('key')]).toEqual(['G1', 'F1', '1']);
    expect(u.searchParams.has('email')).toBe(false);
  });

  it('adds nothing after Decline', () => {
    captureAdParams('?gclid=G1');
    localStorage.setItem(CONSENT_KEY, 'declined');
    expect(withAdParams(url)).toBe(url);
  });

  it('sends AddToCart but never Purchase', () => {
    const fbq = vi.fn(), gtag = vi.fn();
    Object.assign(window, { fbq, gtag });
    trackAddToCart({ variantGid: 'gid://shopify/ProductVariant/42', name: 'X', price: 100, quantity: 2, currency: 'INR' });
    updateConsent('declined');
    expect(fbq.mock.calls[0][1]).toBe('AddToCart');
    expect(fbq.mock.calls[0][2]).toMatchObject({ content_ids: ['42'], value: 200, currency: 'INR' });
    expect(fbq).toHaveBeenLastCalledWith('consent', 'revoke');
    expect(JSON.stringify([fbq.mock.calls, gtag.mock.calls]).toLowerCase()).not.toContain('purchase');
  });
});
