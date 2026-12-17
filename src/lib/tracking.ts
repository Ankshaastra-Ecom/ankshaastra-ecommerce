// Storefront (browsing) tracking only. Purchase is deliberately NOT sent from this site:
// it is measured on Shopify's checkout by the Google & YouTube and Facebook & Instagram apps.
// See docs/conversion-tracking.md.

export const CONSENT_KEY = 'ankshaastra_cookie_consent';
export type Consent = 'accepted' | 'declined' | null;
const PARAMS_KEY = 'ankshaastra_ad_params';
const AD_PARAMS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'];

type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; dataLayer?: unknown[] };
const w = () => window as W;

export function getConsent(): Consent {
  try { const v = localStorage.getItem(CONSENT_KEY); return v === 'accepted' || v === 'declined' ? v : null; } catch { return null; }
}

const googleConsent = (granted: boolean) => {
  const v = granted ? 'granted' : 'denied';
  return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v };
};

/** Remembers ad click ids / UTMs from the landing URL for this tab only. */
export function captureAdParams(search: string = window.location.search) {
  const q = new URLSearchParams(search);
  const found = AD_PARAMS.filter(k => q.get(k)).map(k => [k, q.get(k)!]);
  if (!found.length) return;
  try { sessionStorage.setItem(PARAMS_KEY, JSON.stringify(Object.fromEntries(found))); } catch { /* storage unavailable */ }
}

/** Copies the remembered parameters onto the Shopify checkout URL. Existing parameters are never overwritten. */
export function withAdParams(url: string): string {
  if (getConsent() === 'declined') return url;
  try {
    const saved: Record<string, string> = JSON.parse(sessionStorage.getItem(PARAMS_KEY) || '{}');
    const u = new URL(url);
    for (const k of AD_PARAMS) if (saved[k] && !u.searchParams.has(k)) u.searchParams.set(k, saved[k]);
    return u.toString();
  } catch { return url; }
}

export function initTracking() {
  captureAdParams();
  const id = import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined;
  if (!id || w().gtag) return;
  w().dataLayer = w().dataLayer || [];
  // gtag.js requires the arguments object itself, not an array.
  w().gtag = function () { w().dataLayer!.push(arguments); };
  w().gtag!('consent', 'default', googleConsent(getConsent() === 'accepted'));
  w().gtag!('js', new Date());
  const domain = import.meta.env.VITE_SHOPIFY_CHECKOUT_DOMAIN as string | undefined;
  if (domain) w().gtag!('set', 'linker', { domains: [window.location.hostname, domain] });
  w().gtag!('config', id);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

export function updateConsent(choice: 'accepted' | 'declined') {
  const granted = choice === 'accepted';
  w().gtag?.('consent', 'update', googleConsent(granted));
  w().fbq?.('consent', granted ? 'grant' : 'revoke');
}

export function trackAddToCart(item: { variantGid: string; name: string; price: number; quantity: number; currency: string }) {
  const id = item.variantGid.split('/').pop()!;
  const value = item.price * item.quantity;
  try {
    w().fbq?.('track', 'AddToCart', { content_ids: [id], content_type: 'product', content_name: item.name, value, currency: item.currency });
    w().gtag?.('event', 'add_to_cart', { currency: item.currency, value, items: [{ item_id: id, item_name: item.name, price: item.price, quantity: item.quantity }] });
  } catch { /* tracking must never break the cart */ }
}
