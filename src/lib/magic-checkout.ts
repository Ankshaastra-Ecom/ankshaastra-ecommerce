// // Browser side of Razorpay Magic Checkout (Shopify headless flow). No secrets here: the Razorpay key id comes
// // from the backend, and every privileged call goes through the magic-checkout-* functions.
// // Guide: https://razorpay.com/docs/payments/magic-checkout/shopify/custom/web-integration-nextjs
// import type { ShopifyCart } from '@/lib/shopify-storefront';

// /** Off unless VITE_MAGIC_CHECKOUT_ENABLED is exactly "true". A public flag, not a secret. */
// export const MAGIC_CHECKOUT_ENABLED = String(import.meta.env.VITE_MAGIC_CHECKOUT_ENABLED ?? '').replace(/["'\s]/g, '').toLowerCase() === 'true';
// export const MAGIC_SCRIPT_URL = 'https://checkout.razorpay.com/v1/magic-checkout.js';
// const SCRIPT_ID = 'razorpay-magic-checkout-js';
// const ORDER_KEY = 'ankshaastra_magic_order';      // reusable Razorpay order for an unchanged cart
// const PENDING_KEY = 'ankshaastra_magic_pending';  // payment captured in the browser, Shopify order not yet confirmed
// const ORDER_TTL_MS = 15 * 60 * 1000;

// export type MagicOutcome =
//   | { status: 'redirect'; url: string }
//   | { status: 'dismissed' }
//   | { status: 'start_failed'; message: string; code?: string }       // nothing was charged; safe to offer the standard checkout manually
//   | { status: 'completion_uncertain'; message: string }; // payment may have succeeded; never open a second checkout

// export interface MagicDeps {
//   invoke: (fn: string, body: unknown) => Promise<{ data: any; error: any }>;
//   loadScript: () => Promise<void>;
//   getRazorpay: () => (new (o: any) => { open(): void; on(e: string, h: (r: unknown) => void): void }) | undefined;
//   storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
//   now: () => number;
// }

// export interface MagicBuyer { name?: string; email?: string; contact?: string }

// /** Same lines + discount codes => same fingerprint, so a retry reuses the Razorpay order instead of creating another. */
// export function cartFingerprint(cart: Pick<ShopifyCart, 'id' | 'lines' | 'discountCodes'>): string {
//   const lines = cart.lines.map(l => `${l.merchandiseId}x${l.quantity}`).sort().join('|');
//   const codes = cart.discountCodes.map(d => d.code.toUpperCase()).sort().join(',');
//   return `${cart.id}#${lines}#${codes}`;
// }

// export function loadMagicScript(): Promise<void> {
//   return new Promise((resolve, reject) => {
//     const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
//     if (existing?.dataset.loaded === 'true') return resolve();
//     const s = existing ?? Object.assign(document.createElement('script'), { id: SCRIPT_ID, src: MAGIC_SCRIPT_URL, async: true });
//     s.addEventListener('load', () => { s.dataset.loaded = 'true'; resolve(); });
//     s.addEventListener('error', () => { s.remove(); reject(new Error('script')); });
//     if (!existing) document.head.appendChild(s);
//   });
// }

// const read = <T,>(st: MagicDeps['storage'], k: string): T | null => { try { return JSON.parse(st.getItem(k) || 'null'); } catch { return null; } };
// const write = (st: MagicDeps['storage'], k: string, v: unknown) => { try { st.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

// export const hasPendingCompletion = (st: MagicDeps['storage']) => !!read(st, PENDING_KEY);

// async function complete(deps: MagicDeps, pending: { razorpay_payment_id: string; razorpay_order_id: string }): Promise<MagicOutcome> {
//   const { data, error } = await deps.invoke('magic-checkout-complete', pending);
//   if (error || !data?.orderStatusUrl) {
//     return { status: 'completion_uncertain', message: 'Your payment may have gone through, but we could not confirm the order yet. Please do not pay again — retry confirmation, or check My Orders / contact us.' };
//   }
//   deps.storage.removeItem(PENDING_KEY); deps.storage.removeItem(ORDER_KEY);
//   return { status: 'redirect', url: data.orderStatusUrl };
// }

// /** Retries ONLY the completion call for a payment already made in this browser. Never creates a new checkout. */
// export async function retryCompletion(deps: MagicDeps): Promise<MagicOutcome> {
//   const pending = read<{ razorpay_payment_id: string; razorpay_order_id: string }>(deps.storage, PENDING_KEY);
//   if (!pending) return { status: 'start_failed', message: 'Nothing to confirm.' };
//   return complete(deps, pending);
// }

// export async function openMagicCheckout(cart: ShopifyCart, buyer: MagicBuyer, deps: MagicDeps): Promise<MagicOutcome> {
//   // A payment is awaiting confirmation: starting another checkout could charge twice.
//   if (hasPendingCompletion(deps.storage)) return retryCompletion(deps);

//   try { await deps.loadScript(); } catch { return { status: 'start_failed', message: 'Could not load the secure checkout. Check your connection and try again.' }; }

//   const fp = cartFingerprint(cart);
//   let order = read<{ fp: string; orderId: string; keyId: string; at: number }>(deps.storage, ORDER_KEY);
//   if (!order || order.fp !== fp || deps.now() - order.at > ORDER_TTL_MS) {
//     const { data, error } = await deps.invoke('magic-checkout-start', { cartId: cart.id });
//     if (error || !data?.razorpayOrderId || !data?.keyId) {
//       const code: string | undefined = data?.error ?? error?.context?.error;
//       console.warn('[magic-checkout] start failed:', code ?? error?.message ?? 'unknown');
//       return { status: 'start_failed', code, message: code === 'unavailable' ? 'An item in your cart is no longer available.' : 'Express checkout is unavailable right now. Your cart is safe.' };
//     }
//     order = { fp, orderId: data.razorpayOrderId, keyId: data.keyId, at: deps.now() };
//     write(deps.storage, ORDER_KEY, order);
//   }

//   const Razorpay = deps.getRazorpay();
//   if (!Razorpay) return { status: 'start_failed', message: 'Secure checkout did not load. Please try again.' };

//   return new Promise<MagicOutcome>((resolve) => {
//     const rzp = new Razorpay({
//       key: order!.keyId,
//       one_click_checkout: true, // required for the Magic popup (address + coupons + COD); without it Razorpay opens the plain checkout
//       name: 'Ankshaastra',
//       order_id: order!.orderId,
//       show_coupons: true,
//       prefill: buyer,
//       handler: (r: { razorpay_payment_id: string; razorpay_order_id: string }) => {
//         // Browser callback only proves the popup finished. Persist it, then let the backend/Razorpay confirm.
//         const pending = { razorpay_payment_id: r.razorpay_payment_id, razorpay_order_id: r.razorpay_order_id };
//         write(deps.storage, PENDING_KEY, pending);
//         complete(deps, pending).then(resolve);
//       },
//       modal: { ondismiss: () => resolve({ status: 'dismissed' }) },
//     });
//     rzp.open();
//   });
// }


// Browser side of Razorpay Magic Checkout (Shopify headless flow). No secrets here: the Razorpay key id comes
// from the backend, and every privileged call goes through the magic-checkout-* functions.
// Guide: https://razorpay.com/docs/payments/magic-checkout/shopify/custom/web-integration-nextjs
import type { ShopifyCart } from '@/lib/shopify-storefront';

/** Off unless VITE_MAGIC_CHECKOUT_ENABLED is exactly "true". A public flag, not a secret. */
export const MAGIC_CHECKOUT_ENABLED = String(import.meta.env.VITE_MAGIC_CHECKOUT_ENABLED ?? '').replace(/["'\s]/g, '').toLowerCase() === 'true';
export const MAGIC_SCRIPT_URL = 'https://checkout.razorpay.com/v1/magic-checkout.js';
const SCRIPT_ID = 'razorpay-magic-checkout-js';
const ORDER_KEY = 'ankshaastra_magic_order';      // reusable Razorpay order for an unchanged cart
const PENDING_KEY = 'ankshaastra_magic_pending';  // payment captured in the browser, Shopify order not yet confirmed
const ORDER_TTL_MS = 15 * 60 * 1000;

export type MagicOutcome =
  | { status: 'redirect'; url: string }
  | { status: 'dismissed' }
  | { status: 'start_failed'; message: string; code?: string }       // nothing was charged; safe to offer the standard checkout manually
  | { status: 'confirmed_no_link'; orderName: string; message: string } // Razorpay created the Shopify order but sent no usable status-page link
  | { status: 'completion_uncertain'; message: string }; // payment may have succeeded; never open a second checkout

export interface MagicDeps {
  invoke: (fn: string, body: unknown) => Promise<{ data: any; error: any }>;
  loadScript: () => Promise<void>;
  getRazorpay: () => (new (o: any) => { open(): void; on(e: string, h: (r: unknown) => void): void }) | undefined;
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  now: () => number;
}

export interface MagicBuyer { name?: string; email?: string; contact?: string }

/** Same lines + discount codes => same fingerprint, so a retry reuses the Razorpay order instead of creating another. */
export function cartFingerprint(cart: Pick<ShopifyCart, 'id' | 'lines' | 'discountCodes'>): string {
  const lines = cart.lines.map(l => `${l.merchandiseId}x${l.quantity}`).sort().join('|');
  const codes = cart.discountCodes.map(d => d.code.toUpperCase()).sort().join(',');
  return `${cart.id}#${lines}#${codes}`;
}

export function loadMagicScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing?.dataset.loaded === 'true') return resolve();
    const s = existing ?? Object.assign(document.createElement('script'), { id: SCRIPT_ID, src: MAGIC_SCRIPT_URL, async: true });
    s.addEventListener('load', () => { s.dataset.loaded = 'true'; resolve(); });
    s.addEventListener('error', () => { s.remove(); reject(new Error('script')); });
    if (!existing) document.head.appendChild(s);
  });
}

const read = <T,>(st: MagicDeps['storage'], k: string): T | null => { try { return JSON.parse(st.getItem(k) || 'null'); } catch { return null; } };
const write = (st: MagicDeps['storage'], k: string, v: unknown) => { try { st.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

export const hasPendingCompletion = (st: MagicDeps['storage']) => !!read(st, PENDING_KEY);

async function complete(deps: MagicDeps, pending: { razorpay_payment_id: string; razorpay_order_id: string }): Promise<MagicOutcome> {
  const { data, error } = await deps.invoke('magic-checkout-complete', pending);
  if (!error && !data?.orderStatusUrl && typeof data?.orderName === 'string' && data.orderName) {
    // The order exists in Shopify (Razorpay returned its number) but there is no page to send the buyer to. Never ask them to pay again.
    deps.storage.removeItem(PENDING_KEY); deps.storage.removeItem(ORDER_KEY);
    return { status: 'confirmed_no_link', orderName: data.orderName, message: `Payment received and order ${data.orderName} is placed. We could not open the order page. Please do not pay again. You can check My Orders or contact us.` };
  }
  if (error || !data?.orderStatusUrl) {
    return { status: 'completion_uncertain', message: 'Your payment may have gone through, but we could not confirm the order yet. Please do not pay again — retry confirmation, or check My Orders / contact us.' };
  }
  deps.storage.removeItem(PENDING_KEY); deps.storage.removeItem(ORDER_KEY);
  return { status: 'redirect', url: data.orderStatusUrl };
}

/** Retries ONLY the completion call for a payment already made in this browser. Never creates a new checkout. */
export async function retryCompletion(deps: MagicDeps): Promise<MagicOutcome> {
  const pending = read<{ razorpay_payment_id: string; razorpay_order_id: string }>(deps.storage, PENDING_KEY);
  if (!pending) return { status: 'start_failed', message: 'Nothing to confirm.' };
  return complete(deps, pending);
}

export async function openMagicCheckout(cart: ShopifyCart, buyer: MagicBuyer, deps: MagicDeps): Promise<MagicOutcome> {
  // A payment is awaiting confirmation: starting another checkout could charge twice.
  if (hasPendingCompletion(deps.storage)) return retryCompletion(deps);

  try { await deps.loadScript(); } catch { return { status: 'start_failed', message: 'Could not load the secure checkout. Check your connection and try again.' }; }

  const fp = cartFingerprint(cart);
  let order = read<{ fp: string; orderId: string; keyId: string; at: number }>(deps.storage, ORDER_KEY);
  if (!order || order.fp !== fp || deps.now() - order.at > ORDER_TTL_MS) {
    const { data, error } = await deps.invoke('magic-checkout-start', { cartId: cart.id });
    if (error || !data?.razorpayOrderId || !data?.keyId) {
      const code: string | undefined = data?.error ?? error?.context?.error;
      console.warn('[magic-checkout] start failed:', code ?? error?.message ?? 'unknown');
      return { status: 'start_failed', code, message: code === 'unavailable' ? 'An item in your cart is no longer available.' : 'Express checkout is unavailable right now. Your cart is safe.' };
    }
    order = { fp, orderId: data.razorpayOrderId, keyId: data.keyId, at: deps.now() };
    write(deps.storage, ORDER_KEY, order);
  }

  const Razorpay = deps.getRazorpay();
  if (!Razorpay) return { status: 'start_failed', message: 'Secure checkout did not load. Please try again.' };

  return new Promise<MagicOutcome>((resolve) => {
    const rzp = new Razorpay({
      key: order!.keyId,
      one_click_checkout: true, // required for the Magic popup (address + coupons + COD); without it Razorpay opens the plain checkout
      name: 'Ankshaastra',
      order_id: order!.orderId,
      show_coupons: true,
      prefill: buyer,
      handler: (r: { razorpay_payment_id: string; razorpay_order_id: string }) => {
        // Browser callback only proves the popup finished. Persist it, then let the backend/Razorpay confirm.
        const pending = { razorpay_payment_id: r.razorpay_payment_id, razorpay_order_id: r.razorpay_order_id };
        write(deps.storage, PENDING_KEY, pending);
        complete(deps, pending).then(resolve);
      },
      modal: { ondismiss: () => resolve({ status: 'dismissed' }) },
    });
    rzp.open();
  });
}
