# Shopify integration (one backend: own Supabase project gwjdgenoatwygrpxhmrg)

## Flow
Product page (local photos/descriptions + Shopify price/availability/variant)
→ Shopify cart (Storefront Cart API, cart id in localStorage, expired carts recreated)
→ Shopify hosted checkout (address, payment, COD if enabled in Shopify)
→ Shopify webhooks → `shopify-webhook` function → `shopify_*` tables.
The browser no longer writes `orders`/`order_items`; legacy tables are kept read-only for history.

## Environment variables
| Name | Where | Public? |
|---|---|---|
| Storefront token (in `src/lib/shopify-policies.ts`) | browser | public by design |
| `SHOPIFY_WEBHOOK_SECRET` (app client secret used to sign webhooks) | function secret | server-only |
| `SHOPIFY_SHOP_DOMAIN` (optional, defaults to qn7uc3-xk.myshopify.com) | function secret | server-only |
| `SELLER_GSTIN` (optional; missing → invoices flagged for review) | function secret | server-only |
| `SUPABASE_SERVICE_ROLE_KEY` | already set, function only | server-only |

## Webhook subscriptions (Shopify admin → Settings → Notifications → Webhooks, JSON, latest API version)
URL: `https://<backend-url>/functions/v1/shopify-webhook`
Topics: `orders/create`, `orders/paid`, `orders/updated`, `orders/cancelled`, `refunds/create`.
Signature: base64 HMAC-SHA256 of the raw body in `X-Shopify-Hmac-Sha256`; dedupe key `X-Shopify-Webhook-Id`.
Reference: https://shopify.dev/docs/apps/build/webhooks

## Deploy
1. Apply `supabase/pending-migrations/20261214_shopify_order_sync.sql` (additive; new tables + functions only).
2. Add `SHOPIFY_WEBHOOK_SECRET`.
3. Register the five webhooks; send a test order; check `shopify_webhook_events` and `shopify_orders`.
4. Deploy the site (Vercel) and the function: `supabase functions deploy shopify-webhook --project-ref gwjdgenoatwygrpxhmrg`.

## Rollback
- Site: redeploy the previous commit on Vercel (old checkout returns).
- Webhooks: delete the five subscriptions in Shopify.
- Database (only new objects, legacy data untouched):
  `drop function public.upsert_shopify_order(text,text,jsonb,text,text[]); drop function public.record_shopify_refund(text,jsonb); drop function public._shopify_money(jsonb); drop table public.shopify_invoice_emails, public.shopify_webhook_events, public.shopify_refunds, public.shopify_order_line_items, public.shopify_orders;`
