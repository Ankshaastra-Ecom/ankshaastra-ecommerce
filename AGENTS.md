# Project decisions

- Homepage discovery filters are URL search parameters and use the existing catalog; keep this visual redesign independent of payment-provider migration.
- The homepage uses the compact ProductCard variant so other product-list layouts remain unchanged.
- Products requiring size/frame choices open their detail page before a purchase action, preventing unconfigured cart items.
- The mobile capsule dock starts hidden and becomes available after pointer interaction or upward scrolling; hidden controls must not be focusable.
- Homepage carousel uses existing catalog photos and Embla, with manual controls and reduced-motion-aware rotation, avoiding generated hero artwork.
- Frontend interaction tests use Vitest/jsdom and mocked app contexts, never live customer accounts.

- Painting size and framing controls are native labeled selects for compact mobile selection; retain the existing variant pricing and cart identity.
- Painting prices are assigned per artwork group and size/frame tier in the catalog; preserve stable frame IDs so cart variants remain distinct.
- `src/lib/painting-selection.ts` constructs painting cart variants; color-specific finish IDs prevent different colors from merging into one cart line.
- About, Contact and policy pages open with the shared `src/components/layout/PageHero.tsx` band and `card-spiritual` accordion items, keeping customer-service pages visually consistent.
- The header logo is a transparent PNG (`src/assets/logo.png`) so it blends with the sticky translucent header.
- Homepage carousel slides are full-bleed photos under a deep-purple gradient overlay, avoiding empty letterbox space.

- Discovery uses `src/lib/shop-discovery.ts` for shared search/intention matching and deterministic ritual pairings; never claim these are historical co-purchases.
- Offer totals use `src/lib/shopping-offers.ts` in cart, mini cart, checkout and pairings so bracelet-only quantity tiers, non-stacking coupons and prepaid savings stay consistent.
- PIN checking validates format only, not courier serviceability; delivery copy follows the shipping policy.
- Orders persist the combined offer saving in the numeric `discount` column, defaulting to zero, so checkout and invoices share the same recorded amount.
- Policy pages at /policies/:slug render Shopify Storefront shop policies (src/lib/shopify-policies.ts), sanitized with DOMPurify; Shopify admin is the source of truth for policy text.
