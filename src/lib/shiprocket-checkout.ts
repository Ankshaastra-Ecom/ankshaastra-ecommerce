// Shiprocket (Fastrr) checkout for a custom frontend on a Shopify backend.
import { checkoutUrlFor, type ShopifyCart } from '@/lib/shopify-storefront';
import { getConsent, withAdParams } from '@/lib/tracking';

/** The domain Shiprocket has the store configuration saved under. Empty = use Shopify checkout. */
const SELLER_DOMAIN = String(import.meta.env.VITE_SHIPROCKET_SELLER_DOMAIN ?? '').trim();
export const SHIPROCKET_ENABLED = SELLER_DOMAIN !== '';

const BASE = 'https://fastrr-boost-ui.pickrr.com/assets';

type W = Window & { shiprocketCheckoutEvents?: { buyDirect: (o: unknown) => void } };

/** Adds the seller domain field, script and stylesheet once. */
export function initShiprocket() {
  if (!SHIPROCKET_ENABLED || document.getElementById('sellerDomain')) return;
  const input = Object.assign(document.createElement('input'), { type: 'hidden', id: 'sellerDomain', value: SELLER_DOMAIN });
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${BASE}/styles/shopify.css` });
  const script = Object.assign(document.createElement('script'), { src: `${BASE}/js/channels/shopify.js`, defer: true });
  document.body.appendChild(input);
  document.head.append(css, script);
}

export function shiprocketPayload(cart: ShopifyCart) {
  const coupon = cart.discountCodes.find(d => d.applicable)?.code;
  // Respects cookie consent: withAdParams adds nothing when the visitor declined.
  const utm = new URL(withAdParams(window.location.origin)).search.slice(1);
  const consent = getConsent();
  return {
    type: 'cart',
    // Where Shiprocket sends the buyer if it cannot show its own checkout. Without this it
    // builds <seller domain>/cart/..., which does not exist on this custom frontend.
    ...(cart.checkoutUrl ? { fallbackUrl: withAdParams(checkoutUrlFor(cart.checkoutUrl)) } : {}),
    products: cart.lines.map(l => ({ variantId: l.merchandiseId.split('/').pop()!, quantity: l.quantity })),
    ...(coupon ? { couponCode: coupon } : {}),
    ...(utm ? { utmParams: utm } : {}),
    ...(consent ? { cartAttributes: { cookie_consent: consent } } : {}),
  };
}

/** False when the Shiprocket script is not available, so the caller can fall back. */
export function openShiprocket(cart: ShopifyCart): boolean {
  const api = (window as W).shiprocketCheckoutEvents;
  if (!api) return false;
  try { api.buyDirect(shiprocketPayload(cart)); return true; } catch (e) { console.warn('[shiprocket] could not open', e); return false; }
}
