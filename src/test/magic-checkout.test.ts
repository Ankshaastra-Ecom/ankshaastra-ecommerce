// import { describe, expect, it, vi } from 'vitest';
// import { MagicCheckoutError, buildMagicCartPayload, cartTokenFromId, magicRequest, runComplete, runStart, validateCompleteInput, validateStartInput, type StorefrontCartForMagic } from '../../supabase/functions/_shared/magic-checkout';
// import { cartFingerprint, openMagicCheckout, retryCompletion, type MagicDeps } from '@/lib/magic-checkout';

// const cart = (over: Partial<StorefrontCartForMagic> = {}): StorefrontCartForMagic => ({
//   id: 'gid://shopify/Cart/abc123?key=k1', note: null, attributes: { src: 'web' },
//   lines: [{ quantity: 2, variantGid: 'gid://shopify/ProductVariant/111', productGid: 'gid://shopify/Product/9', available: true }], ...over,
// });
// const env = { keyId: 'rzp_live_x', keySecret: 's', apiBase: 'https://api.example.test/v1' };
// const ok = (data: unknown) => ({ ok: true, status: 200, json: async () => data });

// describe('server helpers (mocked, no network)', () => {
//   it('builds the documented cart payload from Shopify data only', () => {
//     const p = buildMagicCartPayload(cart());
//     expect(p.cart).toMatchObject({ token: 'abc123', item_count: 2, items: [{ id: 111, variant_id: 111, product_id: 9, quantity: 2 }] });
//     expect(JSON.stringify(p)).not.toMatch(/price|total/i); // client totals/prices are never sent
//   });
//   it('rejects empty, unavailable, oversized and malformed carts', () => {
//     expect(() => buildMagicCartPayload(cart({ lines: [] }))).toThrow(MagicCheckoutError);
//     expect(() => buildMagicCartPayload(cart({ lines: [{ ...cart().lines[0], available: false }] }))).toThrow(/no longer available/);
//     expect(() => buildMagicCartPayload(cart({ lines: [{ ...cart().lines[0], quantity: 99 }] }))).toThrow(/quantity/);
//     expect(() => buildMagicCartPayload(cart({ lines: [{ ...cart().lines[0], variantGid: 'evil' }] }))).toThrow();
//   });
//   it('validates inputs', () => {
//     expect(() => validateStartInput({ cartId: 'https://evil' })).toThrow();
//     expect(validateStartInput({ cartId: 'gid://shopify/Cart/abc?key=k' }).cartId).toBeTruthy();
//     expect(cartTokenFromId('gid://shopify/Cart/abc?key=k')).toBe('abc');
//     expect(() => validateCompleteInput({ razorpay_payment_id: 'x', razorpay_order_id: 'order_ABCDEFGHIJKLMN' })).toThrow();
//     expect(validateCompleteInput({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' })).toBeTruthy();
//   });
//   it('puts key_id in the query and the secret only in the Authorization header', () => {
//     const r = magicRequest({ ...env, keySecret: 'SECRETVAL' }, '/magic/order/shopify', { a: 1 });
//     expect(r.url).toBe('https://api.example.test/v1/magic/order/shopify?key_id=rzp_live_x');
//     expect(r.url + String(r.init.body)).not.toContain('SECRETVAL');
//     expect((r.init.headers as any).Authorization).toMatch(/^Basic /);
//   });
//   it('start: checkout id then order id, in order', async () => {
//     const fetcher = vi.fn().mockResolvedValueOnce(ok({ shopify_checkout_id: 'chk_1' })).mockResolvedValueOnce(ok({ order_id: 'order_ABCDEFGHIJKLMN' }));
//     const r = await runStart({ cartId: 'gid://shopify/Cart/abc123?key=k1' }, { fetchCart: async () => cart(), fetcher, env });
//     expect(r).toEqual({ razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'rzp_live_x' });
//     expect(fetcher.mock.calls[0][0]).toContain('/magic/checkout/shopify');
//     expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ shopify_checkout_id: 'chk_1' });
//   });
//   it('start: maps "Authorization Failed" to a clear not_authorized error and stops', async () => {
//     const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: { description: 'Authorization Failed' } }) });
//     await expect(runStart({ cartId: 'gid://shopify/Cart/abc' }, { fetchCart: async () => cart(), fetcher, env })).rejects.toMatchObject({ code: 'not_authorized' });
//     expect(fetcher).toHaveBeenCalledTimes(1);
//   });
//   it('complete: returns only an https order_status_url', async () => {
//     const good = await runComplete({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' }, { fetcher: async () => ok({ order_status_url: 'https://shop.test/s/1', order_id: '#1001' }), env });
//     expect(good.orderStatusUrl).toBe('https://shop.test/s/1');
//     const bad = await runComplete({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' }, { fetcher: async () => ok({ order_status_url: 'javascript:alert(1)' }), env });
//     expect(bad.orderStatusUrl).toBeNull();
//   });
// });

// const shopCart: any = { id: 'gid://shopify/Cart/abc', lines: [{ merchandiseId: 'v1', quantity: 1 }], discountCodes: [] };
// const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
// function deps(over: Partial<MagicDeps> & { open?: (o: any) => void } = {}) {
//   const opts: any[] = [];
//   const d: MagicDeps = {
//     invoke: vi.fn(async (fn: string) => fn === 'magic-checkout-start' ? { data: { razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'rzp_live_x' }, error: null } : { data: { orderStatusUrl: 'https://shop.test/s/1' }, error: null }),
//     loadScript: async () => {},
//     getRazorpay: () => class { constructor(o: any) { opts.push(o); } open() { over.open?.(opts[opts.length - 1]); } on() {} } as any,
//     storage: store(), now: () => 1000, ...over,
//   };
//   return { d, opts };
// }

// describe('browser flow (mocked Razorpay popup; NOT an end-to-end payment test)', () => {
//   it('success: handler → complete → redirect, then clears stored state', async () => {
//     const { d } = deps({ open: o => o.handler({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN', razorpay_signature: 'sig' }) });
//     expect(await openMagicCheckout(shopCart, {}, d)).toEqual({ status: 'redirect', url: 'https://shop.test/s/1' });
//     expect(d.storage.getItem('ankshaastra_magic_pending')).toBeNull();
//   });
//   it('dismissal keeps the cart and a retry reuses the same Razorpay order (no duplicate)', async () => {
//     const { d } = deps({ open: o => o.modal.ondismiss() });
//     expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('dismissed');
//     expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('dismissed');
//     expect((d.invoke as any).mock.calls.filter((c: any[]) => c[0] === 'magic-checkout-start')).toHaveLength(1);
//   });
//   it('a changed cart gets a new order', async () => {
//     const { d } = deps({ open: o => o.modal.ondismiss() });
//     await openMagicCheckout(shopCart, {}, d);
//     await openMagicCheckout({ ...shopCart, lines: [{ merchandiseId: 'v1', quantity: 2 }] }, {}, d);
//     expect((d.invoke as any).mock.calls.filter((c: any[]) => c[0] === 'magic-checkout-start')).toHaveLength(2);
//   });
//   it('start failure is reported without opening any popup', async () => {
//     const { d, opts } = deps({ invoke: async () => ({ data: null, error: new Error('net') }) });
//     expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('start_failed');
//     expect(opts).toHaveLength(0);
//   });
//   it('script load failure never calls the backend', async () => {
//     const { d } = deps({ loadScript: async () => { throw new Error('x'); } });
//     expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('start_failed');
//     expect(d.invoke).not.toHaveBeenCalled();
//   });
//   it('completion failure is uncertain, keeps the payment, and later clicks only retry completion', async () => {
//     let fail = true;
//     const { d, opts } = deps({
//       invoke: vi.fn(async (fn: string) => fn === 'magic-checkout-start' ? { data: { razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'k' }, error: null } : fail ? { data: null, error: new Error('net') } : { data: { orderStatusUrl: 'https://shop.test/s/1' }, error: null }),
//       open: o => o.handler({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN', razorpay_signature: 's' }),
//     });
//     expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('completion_uncertain');
//     expect(d.storage.getItem('ankshaastra_magic_pending')).toBeTruthy();
//     expect((await openMagicCheckout(shopCart, {}, d)).status).toBe('completion_uncertain'); // Pay button must not open a second popup
//     expect(opts).toHaveLength(1);
//     fail = false;
//     expect(await retryCompletion(d)).toEqual({ status: 'redirect', url: 'https://shop.test/s/1' });
//   });
//   it('fingerprint is order-independent and includes discount codes', () => {
//     const a = cartFingerprint({ ...shopCart, lines: [{ merchandiseId: 'a', quantity: 1 }, { merchandiseId: 'b', quantity: 2 }] });
//     const b = cartFingerprint({ ...shopCart, lines: [{ merchandiseId: 'b', quantity: 2 }, { merchandiseId: 'a', quantity: 1 }] });
//     expect(a).toBe(b);
//     expect(cartFingerprint({ ...shopCart, discountCodes: [{ code: 'X', applicable: true }] })).not.toBe(cartFingerprint(shopCart));
//   });
// });


import { describe, expect, it, vi } from 'vitest';
import { MagicCheckoutError, buildMagicCartPayload, cartTokenFromId, magicRequest, runComplete, runStart, validateCompleteInput, validateStartInput, type StorefrontCartForMagic } from '../../supabase/functions/_shared/magic-checkout';
import { cartFingerprint, openMagicCheckout, retryCompletion, type MagicDeps } from '@/lib/magic-checkout';

const cart = (over: Partial<StorefrontCartForMagic> = {}): StorefrontCartForMagic => ({
  id: 'gid://shopify/Cart/abc123?key=k1', note: null, attributes: { src: 'web' },
  lines: [{ quantity: 2, variantGid: 'gid://shopify/ProductVariant/111', productGid: 'gid://shopify/Product/9', available: true }], ...over,
});
const env = { keyId: 'rzp_live_x', keySecret: 's', apiBase: 'https://api.example.test/v1' };
const ok = (data: unknown) => ({ ok: true, status: 200, json: async () => data });

describe('server helpers (mocked, no network)', () => {
  it('builds the documented cart payload from Shopify data only', () => {
    const p = buildMagicCartPayload(cart());
    expect(p.cart).toMatchObject({ token: 'abc123', item_count: 2, items: [{ id: 111, variant_id: 111, product_id: 9, quantity: 2 }] });
    expect(JSON.stringify(p)).not.toMatch(/price|total/i); // client totals/prices are never sent
  });
  it('rejects empty, unavailable, oversized and malformed carts', () => {
    expect(() => buildMagicCartPayload(cart({ lines: [] }))).toThrow(MagicCheckoutError);
    expect(() => buildMagicCartPayload(cart({ lines: [{ ...cart().lines[0], available: false }] }))).toThrow(/no longer available/);
    expect(() => buildMagicCartPayload(cart({ lines: [{ ...cart().lines[0], quantity: 99 }] }))).toThrow(/quantity/);
    expect(() => buildMagicCartPayload(cart({ lines: [{ ...cart().lines[0], variantGid: 'evil' }] }))).toThrow();
  });
  it('validates inputs', () => {
    expect(() => validateStartInput({ cartId: 'https://evil' })).toThrow();
    expect(validateStartInput({ cartId: 'gid://shopify/Cart/abc?key=k' }).cartId).toBeTruthy();
    expect(cartTokenFromId('gid://shopify/Cart/abc?key=k')).toBe('abc');
    expect(() => validateCompleteInput({ razorpay_payment_id: 'x', razorpay_order_id: 'order_ABCDEFGHIJKLMN' })).toThrow();
    expect(validateCompleteInput({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' })).toBeTruthy();
  });
  it('puts key_id in the query and the secret only in the Authorization header', () => {
    const r = magicRequest({ ...env, keySecret: 'SECRETVAL' }, '/magic/order/shopify', { a: 1 });
    expect(r.url).toBe('https://api.example.test/v1/magic/order/shopify?key_id=rzp_live_x');
    expect(r.url + String(r.init.body)).not.toContain('SECRETVAL');
    expect((r.init.headers as any).Authorization).toMatch(/^Basic /);
  });
  it('start: checkout id then order id, in order', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(ok({ shopify_checkout_id: 'chk_1' })).mockResolvedValueOnce(ok({ order_id: 'order_ABCDEFGHIJKLMN' }));
    const r = await runStart({ cartId: 'gid://shopify/Cart/abc123?key=k1' }, { fetchCart: async () => cart(), fetcher, env });
    expect(r).toEqual({ razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'rzp_live_x' });
    expect(fetcher.mock.calls[0][0]).toContain('/magic/checkout/shopify');
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ shopify_checkout_id: 'chk_1' });
  });
  it('start: maps "Authorization Failed" to a clear not_authorized error and stops', async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: { description: 'Authorization Failed' } }) });
    await expect(runStart({ cartId: 'gid://shopify/Cart/abc' }, { fetchCart: async () => cart(), fetcher, env })).rejects.toMatchObject({ code: 'not_authorized' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('complete: returns only an https order_status_url', async () => {
    const good = await runComplete({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' }, { fetcher: async () => ok({ order_status_url: 'https://shop.test/s/1', order_id: '#1001' }), env });
    expect(good.orderStatusUrl).toBe('https://shop.test/s/1');
    const bad = await runComplete({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' }, { fetcher: async () => ok({ order_status_url: 'javascript:alert(1)' }), env });
    expect(bad.orderStatusUrl).toBeNull();
    const noLink = await runComplete({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' }, { fetcher: async () => ok({ order_id: '#1007', secret_like: 'x' }), env });
    expect(noLink).toMatchObject({ orderStatusUrl: null, orderName: '#1007', shape: { keys: ['order_id', 'secret_like'], orderStatusUrlType: 'undefined' } });
  });
});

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
