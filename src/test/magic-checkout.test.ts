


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
//     const noLink = await runComplete({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN' }, { fetcher: async () => ok({ order_id: '#1007', secret_like: 'x' }), env });
//     expect(noLink).toMatchObject({ orderStatusUrl: null, orderName: '#1007', shape: { keys: ['order_id', 'secret_like'], orderStatusUrlType: 'undefined' } });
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
//   it('completion with an order number but no link is confirmed, clears the pending payment, and never redirects', async () => {
//     const { d } = deps({
//       invoke: vi.fn(async (fn: string) => fn === 'magic-checkout-start' ? { data: { razorpayOrderId: 'order_ABCDEFGHIJKLMN', keyId: 'k' }, error: null } : { data: { orderStatusUrl: null, orderName: '#1007' }, error: null }),
//       open: o => o.handler({ razorpay_payment_id: 'pay_ABCDEFGHIJKLMN', razorpay_order_id: 'order_ABCDEFGHIJKLMN', razorpay_signature: 's' }),
//     });
//     const r = await openMagicCheckout(shopCart, {}, d);
//     expect(r.status).toBe('confirmed_no_link');
//     expect(d.storage.getItem('ankshaastra_magic_pending')).toBeNull();
//   });
//   it('fingerprint is order-independent and includes discount codes', () => {
//     const a = cartFingerprint({ ...shopCart, lines: [{ merchandiseId: 'a', quantity: 1 }, { merchandiseId: 'b', quantity: 2 }] });
//     const b = cartFingerprint({ ...shopCart, lines: [{ merchandiseId: 'b', quantity: 2 }, { merchandiseId: 'a', quantity: 1 }] });
//     expect(a).toBe(b);
//     expect(cartFingerprint({ ...shopCart, discountCodes: [{ code: 'X', applicable: true }] })).not.toBe(cartFingerprint(shopCart));
//   });
// });


// Razorpay Magic Checkout (Shopify headless) helpers. Pure TypeScript: no Deno-only APIs, so they run in tests.
//
// Source: https://razorpay.com/docs/payments/magic-checkout/shopify/custom/web-integration-nextjs
// ITEMS MARKED "UNVERIFIED" ARE NOT DOCUMENTED ON THAT PAGE and must be confirmed with Razorpay before any live call:
//   - API base URL (the page shows only paths: /magic/checkout/shopify, /magic/order/shopify, /1cc/shopify/complete)
//   - how credentials are sent (the page shows only the key_id query parameter)
//   - how cart.token is derived from a Storefront cart
//   - test-mode support (the page's examples use rzp_live_ keys only)

export const MAX_LINE_QUANTITY = 10;
export const MAX_LINES = 50;

export class MagicCheckoutError extends Error {
  constructor(public code: string, message: string, public status = 400) { super(message); }
}

export interface StorefrontCartLine { quantity: number; variantGid: string; productGid: string; available: boolean }
export interface StorefrontCartForMagic {
  id: string;
  note: string | null;
  attributes: Record<string, string>;
  lines: StorefrontCartLine[];
}

/** "gid://shopify/ProductVariant/123" -> 123. Anything else is rejected, never guessed. */
export function numericId(gid: string, type: 'Product' | 'ProductVariant'): number {
  const m = new RegExp(`^gid://shopify/${type}/(\\d+)$`).exec(gid ?? '');
  if (!m) throw new MagicCheckoutError('bad_cart', `Unexpected ${type} id`, 422);
  return Number(m[1]);
}

const CART_ID = /^gid:\/\/shopify\/Cart\/[A-Za-z0-9_-]+(\?key=[A-Za-z0-9_-]+)?$/;

export function validateStartInput(body: unknown): { cartId: string } {
  const cartId = (body as any)?.cartId;
  if (typeof cartId !== 'string' || cartId.length > 200 || !CART_ID.test(cartId)) throw new MagicCheckoutError('bad_input', 'cartId is invalid');
  return { cartId };
}

/**
 * UNVERIFIED: the guide says cart.token is the "Unique cart token from Shopify cart creation" but not how to read it.
 * Assumption: it is everything after "gid://shopify/Cart/", INCLUDING "?key=..." (that is what Shopify's own cart token
 * looks like, and Razorpay needs the key to read the cart back; without it they answer "invalid cart token").
 */
export function cartTokenFromId(cartId: string): string {
  const m = /^gid:\/\/shopify\/Cart\/(.+)$/.exec(cartId);
  if (!m) throw new MagicCheckoutError('bad_input', 'cartId is invalid');
  return m[1];
}

/** Authoritative cart checks. Quantities and availability come from Shopify, never from the browser. */
export function assertCartPurchasable(cart: StorefrontCartForMagic): void {
  if (!cart.lines.length) throw new MagicCheckoutError('empty_cart', 'Cart is empty', 409);
  if (cart.lines.length > MAX_LINES) throw new MagicCheckoutError('bad_cart', 'Too many lines', 422);
  for (const l of cart.lines) {
    if (!Number.isInteger(l.quantity) || l.quantity < 1 || l.quantity > MAX_LINE_QUANTITY) throw new MagicCheckoutError('bad_cart', 'Invalid quantity', 422);
    if (!l.available) throw new MagicCheckoutError('unavailable', 'An item in the cart is no longer available', 409);
  }
}

/** Body for POST /magic/checkout/shopify, using only the documented fields. */
export function buildMagicCartPayload(cart: StorefrontCartForMagic) {
  assertCartPurchasable(cart);
  const items = cart.lines.map(l => {
    const variantId = numericId(l.variantGid, 'ProductVariant');
    return {
      id: variantId, // UNVERIFIED: guide lists a mandatory item "id" without defining it; Shopify cart-item ids equal the variant id.
      quantity: l.quantity,
      product_id: numericId(l.productGid, 'Product'),
      variant_id: variantId,
    };
  });
  return {
    cart: {
      token: cartTokenFromId(cart.id),
      note: cart.note ?? null,
      attributes: cart.attributes,
      item_count: items.reduce((s, i) => s + i.quantity, 0),
      items,
    },
  };
}

const RZP_PAYMENT_ID = /^pay_[A-Za-z0-9]{14}$/;
const RZP_ORDER_ID = /^order_[A-Za-z0-9]{14}$/;

export function validateCompleteInput(body: unknown): { razorpay_payment_id: string; razorpay_order_id: string } {
  const b = body as any;
  if (typeof b?.razorpay_payment_id !== 'string' || !RZP_PAYMENT_ID.test(b.razorpay_payment_id)) throw new MagicCheckoutError('bad_input', 'razorpay_payment_id is invalid');
  if (typeof b?.razorpay_order_id !== 'string' || !RZP_ORDER_ID.test(b.razorpay_order_id)) throw new MagicCheckoutError('bad_input', 'razorpay_order_id is invalid');
  return { razorpay_payment_id: b.razorpay_payment_id, razorpay_order_id: b.razorpay_order_id };
}

export interface MagicEnv { keyId: string; keySecret?: string; apiBase: string }

/** UNVERIFIED: base URL default and Basic auth. Razorpay's general API uses Basic key_id:key_secret; the Magic guide does not say. */
export function magicRequest(env: MagicEnv, path: string, body: unknown): { url: string; init: RequestInit } {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (env.keySecret) headers.Authorization = `Basic ${btoa(`${env.keyId}:${env.keySecret}`)}`;
  return { url: `${env.apiBase}${path}?key_id=${encodeURIComponent(env.keyId)}`, init: { method: 'POST', headers, body: JSON.stringify(body) } };
}

export type Fetcher = (url: string, init: RequestInit) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;

async function callMagic(fetcher: Fetcher, env: MagicEnv, path: string, body: unknown): Promise<any> {
  const { url, init } = magicRequest(env, path, body);
  let res;
  try { res = await fetcher(url, init); }
  catch { throw new MagicCheckoutError('upstream_unreachable', 'Could not reach Razorpay', 502); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Razorpay answers "Authorization Failed" until its team links the Shopify store to the MID.
    const msg = String(data?.error?.description ?? data?.error?.message ?? '');
    if (/authorization failed/i.test(msg)) throw new MagicCheckoutError('not_authorized', 'Magic Checkout is not authorized for this store yet', 503);
    throw new MagicCheckoutError('upstream_error', 'Razorpay rejected the request', 502);
  }
  return data;
}

/** Steps 1 and 2 of the guide: Magic checkout id, then Razorpay order id. Never creates Shopify or local orders. */
export async function runStart(
  input: { cartId: string },
  deps: { fetchCart: (cartId: string) => Promise<StorefrontCartForMagic | null>; fetcher: Fetcher; env: MagicEnv },
) {
  const cart = await deps.fetchCart(input.cartId);
  if (!cart) throw new MagicCheckoutError('cart_not_found', 'Cart not found or expired', 404);
  const payload = buildMagicCartPayload(cart);
  const checkout = await callMagic(deps.fetcher, deps.env, '/magic/checkout/shopify', payload);
  const shopifyCheckoutId = checkout?.shopify_checkout_id;
  if (typeof shopifyCheckoutId !== 'string' || !shopifyCheckoutId) throw new MagicCheckoutError('upstream_error', 'No shopify_checkout_id returned', 502);
  const order = await callMagic(deps.fetcher, deps.env, '/magic/order/shopify', { shopify_checkout_id: shopifyCheckoutId });
  if (typeof order?.order_id !== 'string' || !RZP_ORDER_ID.test(order.order_id)) throw new MagicCheckoutError('upstream_error', 'No valid order_id returned', 502);
  return { razorpayOrderId: order.order_id, keyId: deps.env.keyId };
}

/**
 * Step 5 of the guide. Razorpay validates the payment and creates the Shopify order; this function writes nothing locally.
 * Paid state reaches our database only via the HMAC-verified shopify-webhook (orders/create, orders/paid).
 */
export async function runComplete(
  input: { razorpay_payment_id: string; razorpay_order_id: string },
  deps: { fetcher: Fetcher; env: MagicEnv },
) {
  const data = await callMagic(deps.fetcher, deps.env, '/1cc/shopify/complete', input);
  const url = typeof data?.order_status_url === 'string' ? data.order_status_url : null;
  let safeUrl: string | null = null;
  try { if (url && new URL(url).protocol === 'https:') safeUrl = url; } catch { /* leave null */ }
  // `shape` lists only key NAMES (never values) so a missing link can be diagnosed from the browser's Network tab. Remove once understood.
  return {
    orderStatusUrl: safeUrl,
    orderName: typeof data?.order_id === 'string' ? data.order_id : null,
    shape: { keys: Object.keys(data ?? {}), orderStatusUrlType: typeof data?.order_status_url },
  };
}
