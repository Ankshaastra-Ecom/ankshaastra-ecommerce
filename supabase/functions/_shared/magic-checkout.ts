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
  return { orderStatusUrl: safeUrl, orderName: typeof data?.order_id === 'string' ? data.order_id : null };
}
