# Razorpay Magic Checkout (Shopify headless) — status: built, DISABLED, UNVERIFIED end-to-end

Guide: https://razorpay.com/docs/payments/magic-checkout/shopify/custom/web-integration-nextjs

## Flow
Shopify Storefront cart (existing) → `magic-checkout-start` (reads cart from Shopify, POST /magic/checkout/shopify, POST /magic/order/shopify)
→ browser opens `magic-checkout.js` popup with `order_id` → handler → `magic-checkout-complete` (POST /1cc/shopify/complete; Razorpay verifies payment, creates the Shopify order)
→ redirect to `order_status_url`. Local order + the one invoice email still come only from `shopify-webhook` (unchanged); these functions write nothing.

## Flags / environment variable names (values never in git)
- Browser (public flag): `VITE_MAGIC_CHECKOUT_ENABLED=true` (absent = old Shopify-hosted checkout)
- Functions: `MAGIC_CHECKOUT_ENABLED` (must be `true`), `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `SHOPIFY_STOREFRONT_TOKEN`, optional `RAZORPAY_MAGIC_API_BASE`, `SHOPIFY_SHOP_DOMAIN`

## NOT documented by Razorpay's page — confirm with Razorpay before any call
1. API base URL (page shows only paths). 2. Auth (page shows only `key_id` query param; code sends Basic key_id:secret if a secret is set).
3. How `cart.token` is derived from a Storefront cart (code assumes the id segment of the cart gid). 4. Meaning of item `id` (code sends the variant id).
5. Test-mode keys (examples use `rzp_live_`). 6. Whether `/1cc/shopify/complete` is idempotent. 7. Webhooks (none documented; Shopify's orders webhooks are used).
8. `checkout.js` (old, in index.html) and `magic-checkout.js` both define `window.Razorpay`; the loader appends magic last. Remove the old tag if it conflicts.

## Approved end-to-end test (needs Razorpay to link MID + authorize APIs first)
1. Set function secrets; set `MAGIC_CHECKOUT_ENABLED=true`; deploy the two functions only.
2. Deploy a Vercel PREVIEW with `VITE_MAGIC_CHECKOUT_ENABLED=true` (production stays off).
3. Add Vijay Gati Red (₹1) to cart, Pay securely; confirm cart creation → checkout id → order id → popup → real ₹1 payment (explicit approval).
4. Check: one Shopify order, one `shopify_orders` row, one invoice email, no row in legacy `orders`; retry confirmation does not duplicate.
5. Then enable the flag in production.

## Rollback
Unset `VITE_MAGIC_CHECKOUT_ENABLED` and redeploy (old checkout returns at once); set `MAGIC_CHECKOUT_ENABLED=false`. No DB changes were made.
