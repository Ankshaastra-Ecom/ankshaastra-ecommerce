# Project decisions

- Homepage discovery filters are URL search parameters and use the existing catalog; keep this visual redesign independent of payment-provider migration.
- The homepage uses the compact ProductCard variant so other product-list layouts remain unchanged.
- Products requiring size/frame choices open their detail page before a purchase action, preventing unconfigured cart items.
- Mobile navigation stays in the header/menu; never mount the retired Home/Search/Cart/Account bottom dock, to preserve the owner’s single purchase-strip layout.
- Homepage carousel uses existing catalog photos and Embla, with manual controls and reduced-motion-aware rotation, avoiding generated hero artwork.
- Frontend interaction tests use Vitest/jsdom and mocked app contexts, never live customer accounts.

- Painting size and framing controls are native labeled selects for compact mobile selection; retain the existing Shopify variant pricing and cart identity.
- Painting prices are assigned per artwork group and size/frame tier in the catalog; preserve stable frame IDs so cart variants remain distinct.
- `src/lib/painting-selection.ts` constructs painting cart variants; color-specific finish IDs prevent different colors from merging into one cart line.
- About, Contact and policy pages open with the shared `src/components/layout/PageHero.tsx` band and `card-spiritual` accordion items, keeping customer-service pages visually consistent.
- The header logo is a transparent PNG (`src/assets/logo.png`) so it blends with the sticky translucent header.
- Homepage carousel slides are full-bleed photos under a deep-purple gradient overlay, avoiding empty letterbox space.

- Discovery uses `src/lib/shop-discovery.ts` for shared search/intention matching and deterministic ritual pairings; never claim these are historical co-purchases.
- PIN checking validates format only, not courier serviceability; delivery copy follows the shipping policy.
- Orders persist the combined offer saving in the numeric `discount` column, defaulting to zero, so checkout and invoices share the same recorded amount.
- Policy pages at /policies/:slug render Shopify Storefront shop policies (src/lib/shopify-policies.ts), sanitized with DOMPurify; Shopify admin is the source of truth for policy text.

- Shopify is the commerce source of truth: prices, variants, availability, cart totals and discounts come from the Storefront API (`src/lib/shopify-storefront.ts`); local catalog keeps editorial content only.
- Shopper-facing products and categories come only from `src/hooks/useListedProducts.ts`, never directly from `src/data/products.ts`, so items unlisted in Shopify disappear everywhere; a Shopify failure keeps the full local list.
- The cart is a Shopify cart (`src/context/CartContext.tsx`); checkout redirects to Shopify's checkoutUrl. Never write orders from the browser.
- Shopify orders sync only through the HMAC-verified `shopify-webhook` function into `shopify_*` tables via security-definer upsert functions; legacy `orders`/`order_items` stay as history.
- Payment method is derived from Shopify gateway names only (`_shared/shopify-orders.ts`), never from payment status.
- Shopify invoices use Shopify tax lines verbatim (`src/utils/generateShopifyInvoice.ts`); no hardcoded GST split, no invented GSTIN/HSN.
- Vastu painting cards, search rows and the product page resolve their variant only through `src/lib/painting-default-variant.ts` (via `commerceView`); the default is the first retained catalog size (17×23) in Black Floating Frame, with the lowest-priced available variant as its sold-out fallback, and the selected variant lives in `?variant=` so a link always opens the variant it priced. Cards may label that default price "From", but never show a local painting price.
- Product descriptions come only from Shopify `descriptionHtml`; the text before the first heading shows beside the price and each headed section becomes a collapsible row (`shopifyDescriptionSections`, `src/lib/shopify-description.ts`) under the trust badges, so Shopify headings control the rows and size/frame selection stays near the top.
- `docs/shopify-descriptions/` holds the HTML drafts sent to Shopify (h3 section headings + lists); the website never reads these files.
- Buy Now and every cart checkout button call `useExpressCheckout` (`src/hooks/useExpressCheckout.ts`), which opens Magic Checkout in place; `/checkout` is only the fallback (Magic off, payment awaiting confirmation, or the window failing), so purchase stays one step.
- Delivery wording comes from `src/lib/delivery.ts` (`DOMESTIC_DELIVERY`, `CUSTOM_ORDER_NOTE`) so every page states the same estimate.
