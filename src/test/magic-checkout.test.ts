import { describe, expect, it, vi } from 'vitest';
import { cartFingerprint, openMagicCheckout, retryCompletion, type MagicDeps } from '@/lib/magic-checkout';

const shopCart: any = { id: 'gid://shopify/Cart/abc', lines: [{ merchandiseId: 'v1', quantity: 1 }], discountCodes: [] };
const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
function deps(over: Partial<MagicDeps> & { open?: (o: any) => void } = {}) {
  const opts: any[] = [];
  const d: MagicDeps = {
    invoke: vi.fn(async (fn: string) => fn === 'magic-checkout-start' ? { data: { razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'rzp_live_x' }, error: null } : { data: { orderStatusUrl: 'https://shop.test/s/1' }, error: null }),
    loadScript: async () => {},
    getRazorpay: () => class { constructor(o: any) { opts.push(o); } open() { over.open?.(opts[opts.length - 1]); } on() {} } as any,
    storage: store(), now: () => 1000, ...over,
  };
  return { d, opts };
}

describe('browser flow (mocked Razorpay popup; NOT an end-to-end payment test)', () => {
  it('success: handler → complete → redirect, then clears stored state', async () => {
    const { d } = deps({ open: o => o.handler({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN', razorpay_signature: 'sig' }) });
    expect(await openMagicCheckout(shopCart, {}, d)).toEqual({ status: 'redirect', url: 'https://shop.test/s/1' });
    expect(d.storage.getItem('ankshaastra_magic_pending')).toBeNull();
  });
  it('dismissal keeps the cart and a retry reuses the same Razorpay order (no duplicate)', async () => {
    const { d } = deps({ open: o => o.modal.ondismiss() });
    expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('dismissed');
    expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('dismissed');
    expect((d.invoke as any).mock.calls.filter((c: any[]) => c[0] === 'magic-checkout-start')).toHaveLength(1);
  });
  it('a changed cart gets a new order', async () => {
    const { d } = deps({ open: o => o.modal.ondismiss() });
    await openMagicCheckout(shopCart, {}, d);
    await openMagicCheckout({ ...shopCart, lines: [{ merchandiseId: 'v1', quantity: 2 }] }, {}, d);
    expect((d.invoke as any).mock.calls.filter((c: any[]) => c[0] === 'magic-checkout-start')).toHaveLength(2);
  });
  it('start failure is reported without opening any popup', async () => {
    const { d, opts } = deps({ invoke: async () => ({ data: null, error: new Error('net') }) });
    expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('start_failed');
    expect(opts).toHaveLength(0);
  });
  it('script load failure never calls the backend', async () => {
    const { d } = deps({ loadScript: async () => { throw new Error('x'); } });
    expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('start_failed');
    expect(d.invoke).not.toHaveBeenCalled();
  });
  it('completion failure is uncertain, keeps the payment, and later clicks only retry completion', async () => {
    let fail = true;
    const { d, opts } = deps({
      invoke: vi.fn(async (fn: string) => fn === 'magic-checkout-start' ? { data: { razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'k' }, error: null } : fail ? { data: null, error: new Error('net') } : { data: { orderStatusUrl: 'https://shop.test/s/1' }, error: null }),
      open: o => o.handler({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN', razorpay_signature: 's' }),
    });
    expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('completion_uncertain');
    expect(d.storage.getItem('ankshaastra_magic_pending')).toBeTruthy();
    expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('completion_uncertain'); // Pay button must not open a second popup
    expect(opts).toHaveLength(1);
    fail = false;
    expect(await retryCompletion(d)).toEqual({ status: 'redirect', url: 'https://shop.test/s/1' });
  });
  it('completion with an order number but no link is confirmed, clears the pending payment, and never redirects', async () => {
    const { d } = deps({
      invoke: vi.fn(async (fn: string) => fn === 'magic-checkout-start' ? { data: { razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'k' }, error: null } : { data: { orderStatusUrl: null, orderName: '#1007' }, error: null }),
      open: o => o.handler({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN', razorpay_signature: 's' }),
    });
    const r = await openMagicCheckout(shopCart, {}, d);
    expect(r.status).toBe('confirmed_no_link');
    expect(d.storage.getItem('ankshaastra_magic_pending')).toBeNull();
  });
  it('fingerprint is order-independent and includes discount codes', () => {
    const a = cartFingerprint({ ...shopCart, lines: [{ merchandiseId: 'a', quantity: 1 }, { merchandiseId: 'b', quantity: 2 }] });
    const b = cartFingerprint({ ...shopCart, lines: [{ merchandiseId: 'b', quantity: 2 }, { merchandiseId: 'a', quantity: 1 }] });
    expect(a).toBe(b);
    expect(cartFingerprint({ ...shopCart, discountCodes: [{ code: 'X', applicable: true }] })).not.toBe(cartFingerprint(shopCart));
  });
});
