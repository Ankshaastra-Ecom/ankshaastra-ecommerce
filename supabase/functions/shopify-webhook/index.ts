// Receives Shopify order webhooks. Verifies HMAC on the raw body, deduplicates by webhook id,
// and stores orders atomically through database functions. Sends no emails.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { invoiceReviewNotes, isSupportedTopic, mapPaymentMethod, verifyShopifyHmac } from '../_shared/shopify-orders.ts';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method not allowed' });

  const secret = Deno.env.get('SHOPIFY_WEBHOOK_SECRET');
  const allowedShop = Deno.env.get('SHOPIFY_SHOP_DOMAIN') ?? 'qn7uc3-xk.myshopify.com';
  if (!secret) return json(503, { error: 'webhook not configured' });

  const raw = await req.text(); // raw body: must be read before any JSON parsing
  if (!(await verifyShopifyHmac(raw, req.headers.get('x-shopify-hmac-sha256'), secret))) return json(401, { error: 'invalid signature' });

  const shop = req.headers.get('x-shopify-shop-domain') ?? '';
  const topic = req.headers.get('x-shopify-topic');
  const webhookId = req.headers.get('x-shopify-webhook-id') ?? req.headers.get('x-shopify-event-id');
  if (shop !== allowedShop) return json(403, { error: 'unexpected shop' });
  if (!isSupportedTopic(topic)) return json(200, { ignored: topic });
  if (!webhookId) return json(400, { error: 'missing webhook id' });

  let payload: any;
  try { payload = JSON.parse(raw); } catch { return json(400, { error: 'invalid json' }); }
  if (!payload?.id) return json(400, { error: 'missing id' });

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  // Dedupe: a delivery already processed is acknowledged without reprocessing.
  const { data: seen } = await db.from('shopify_webhook_events').select('processed_at').eq('webhook_id', webhookId).maybeSingle();
  if (seen?.processed_at) return json(200, { duplicate: true });
  if (!seen) {
    const { error } = await db.from('shopify_webhook_events').insert({
      webhook_id: webhookId, shop_domain: shop, topic, triggered_at: req.headers.get('x-shopify-triggered-at'),
    });
    if (error && error.code !== '23505') return json(500, { error: 'could not record event' });
  }

  let result: string;
  if (topic === 'refunds/create') {
    const { data, error } = await db.rpc('record_shopify_refund', { p_shop: shop, p_refund: payload });
    if (error) { await db.from('shopify_webhook_events').update({ error: error.message }).eq('webhook_id', webhookId); return json(500, { error: 'refund not stored' }); }
    result = data as string;
  } else {
    const { data, error } = await db.rpc('upsert_shopify_order', {
      p_shop: shop, p_topic: topic, p_order: payload,
      p_payment_method: mapPaymentMethod(payload.payment_gateway_names),
      p_review_notes: invoiceReviewNotes(payload, Deno.env.get('SELLER_GSTIN')),
    });
    // Failure leaves processed_at empty, so Shopify's retry reprocesses safely.
    if (error) { await db.from('shopify_webhook_events').update({ error: error.message }).eq('webhook_id', webhookId); return json(500, { error: 'order not stored' }); }
    result = data as string;
  }

  await db.from('shopify_webhook_events').update({ processed_at: new Date().toISOString(), result, error: null }).eq('webhook_id', webhookId);
  return json(200, { ok: true, result });
});
