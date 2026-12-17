# Purchase conversion tracking: ankshaastra.in (17 Dec 2026)

**Status: not verified end to end. No test order, deployment or Shopify/Google/Meta change has been made.**

## 1. What the repository contains
| Item | Found |
|---|---|
| Meta Pixel `1502266021793183` | `index.html` (also seen on the live page): PageView + noscript image. It ignored "Decline" |
| GTM, Google Ads tag, GA4 tag | None (only a Search Console verification tag) |
| Conversions API / Measurement Protocol | None |
| Purchase trigger | `OrderConfirmation.tsx` pushed `purchase` to `dataLayer` from sessionStorage. Nothing writes that key now, and no GTM reads it. Removed |
| Razorpay callbacks / webhooks, `shopify-webhook` | Send nothing to ad platforms. Left unchanged |
| Checkout path in code | Shopify hosted checkout. Magic Checkout runs only if `VITE_MAGIC_CHECKOUT_ENABLED=true` (not in repo `.env`; Vercel value unknown) |

Duplicate risks: (a) a custom pixel added next to the Google or Meta app; (b) two primary Google Ads purchase actions (app tag + GA4 import); (c) a Meta "Event Setup Tool" rule or another tool creating Purchase; (d) Razorpay Magic's own analytics, if switched on.

## 2. Strategy (one sender per destination)
| Destination | Sender | Identifier / dedup |
|---|---|---|
| GA4 | Google & YouTube app | Shopify sets `transaction_id` (confirm the value in DebugView) |
| Google Ads | Google & YouTube app's purchase action = **only primary**. GA4 imported purchase = **secondary** | transaction ID, deduplicated within one action only |
| Meta | Facebook & Instagram app, data sharing **Maximum** (Pixel + Conversions API), dataset `1502266021793183` | Shopify sets the shared `event_id`; Meta matches `event_name` + `event_id` (48 h). Confirm "Deduplicated" in Events Manager |

The storefront and our backend send **no** Purchase, so there is no second sender to reconcile, and webhook retries cannot create conversions.

## 3. Shopify / Google / Meta settings to apply (not applied)
1. Google & YouTube app: connect the GA4 property and Google Ads account, conversion measurement on.
2. Google Ads → Goals → Summary: one primary Purchase action; all others secondary.
3. Facebook & Instagram app → Data sharing: Maximum, dataset `1502266021793183`.
4. Events Manager: remove any Purchase rule from Event Setup Tool.
5. Vercel env: `VITE_GA4_MEASUREMENT_ID` = the same property as step 1; `VITE_SHOPIFY_CHECKOUT_DOMAIN` = host of the checkout URL.
6. Recommended, needs approval because it touches checkout domain settings: serve checkout from a subdomain such as `checkout.ankshaastra.in`. Across unrelated domains, cookies and storefront consent are not shared and attribution can be lost.

Only if an app cannot be used: `docs/shopify-custom-pixel.fallback.js` covers GA4 and Google Ads. Do not run both for one destination. There is no Meta fallback (the app is needed for server events).

## 4. Information needed
1. Settings → Customer events: name and status of every app pixel and custom pixel.
2. Google & YouTube app: connected GA4 ID and Ads account ID.
3. Google Ads → Goals → Summary: each Purchase action, its source, primary/secondary.
4. Facebook & Instagram app: data sharing level and dataset ID.
5. Events Manager → Purchase: last 28 days, connection method (Browser / Server / both).
6. The domain in the address bar on Shopify checkout.
7. Vercel value of `VITE_MAGIC_CHECKOUT_ENABLED`; any analytics IDs set in Razorpay Magic Checkout.
8. Any post-purchase upsell app; Shopify Customer privacy / cookie banner settings.

## 5. Test plan (NOT run)
Needs an approved test order. Tools: Shopify pixel helper, Google Tag Assistant + GA4 DebugView, Meta Test Events.
| Test | Expected |
|---|---|
| One completed order | 1 GA4 purchase, 1 Ads primary conversion, Meta browser + server shown as one |
| Refresh / revisit thank-you page | No new purchase |
| Cancel / fail payment | No purchase |
| Repeated webhook / success callback | No purchase (they send none) |
| Accept vs Decline | Declined visitor is not tracked for marketing |
| Arrive with `?gclid=test&utm_source=test` | Parameters still present on checkout URL; cart and discount intact |

"Received" (Test Events, DebugView) is not "attributed": Ads and Meta reporting can lag, and test traffic with no ad click is not attributed.

## 6. Known limits
- **Magic Checkout:** Razorpay creates the order and the buyer lands on the order status page, so `checkout_completed` will likely not fire (inference). Test before enabling; if purchases are missing, a server-side sender must be designed.
- COD orders count as purchases when placed. Cancellations and refunds are not retracted.
- If the thank-you page never loads, browser purchase events are lost.
- With an upsell app, the event fires on the first upsell page.
- The Meta noscript image still loads without JavaScript. Whether the banner text is legally sufficient was not assessed.

## Sources
- https://shopify.dev/docs/api/web-pixels-api/standard-events/checkout_completed
- https://shopify.dev/docs/api/customer-privacy
- https://shopify.dev/docs/storefronts/mobile/checkout-kit/privacy-compliance (`visitorConsent`)
- https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events
- https://support.google.com/google-ads/answer/6386790 (not opened; cited by secondary sources)
