// Pure helpers for Shopify order webhooks. No Deno-only APIs, so they run in tests too.

const enc = new TextEncoder();

function base64ToBytes(b64: string): Uint8Array | null {
  try {
    const bin = atob(b64);
    return Uint8Array.from(bin, c => c.charCodeAt(0));
  } catch { return null; }
}

/** Constant-time comparison over the full length of both inputs. */
export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/** Shopify signs the raw request body with HMAC-SHA256 (base64) using the app's client secret. */
export async function verifyShopifyHmac(rawBody: string, hmacHeader: string | null, secret: string): Promise<boolean> {
  if (!hmacHeader || !secret) return false;
  const given = base64ToBytes(hmacHeader.trim());
  if (!given) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(rawBody)));
  return timingSafeEqual(expected, given);
}

export type PaymentMethod = 'cod' | 'razorpay' | 'manual' | 'other' | 'unknown';

/**
 * Payment method comes only from the gateway names Shopify records, never from payment status.
 * A plain "manual" gateway is kept as manual: it is not assumed to be Cash on Delivery.
 */
export function mapPaymentMethod(gatewayNames: unknown): PaymentMethod {
  const names = Array.isArray(gatewayNames) ? gatewayNames.map(n => String(n).toLowerCase()) : [];
  if (!names.length) return 'unknown';
  if (names.some(n => /cash on delivery|\bcod\b/.test(n))) return 'cod';
  if (names.some(n => n.includes('razorpay'))) return 'razorpay';
  if (names.every(n => n === 'manual')) return 'manual';
  return 'other';
}

/** Out-of-order protection: only apply an event whose order timestamp is not older than what is stored. */
export function shouldApplyUpdate(incomingUpdatedAt: string | null | undefined, storedUpdatedAt: string | null | undefined): boolean {
  if (!storedUpdatedAt) return true;
  if (!incomingUpdatedAt) return false;
  return Date.parse(incomingUpdatedAt) >= Date.parse(storedUpdatedAt);
}

export const SUPPORTED_TOPICS = ['orders/create', 'orders/paid', 'orders/updated', 'orders/cancelled', 'refunds/create'] as const;
export type SupportedTopic = typeof SUPPORTED_TOPICS[number];
export const isSupportedTopic = (t: string | null): t is SupportedTopic => !!t && (SUPPORTED_TOPICS as readonly string[]).includes(t);

/** Details a GST invoice needs that Shopify order data does not reliably contain. Never invented. */
export function invoiceReviewNotes(order: any, sellerGstin?: string | null): string[] {
  const notes: string[] = [];
  if (!sellerGstin) notes.push('Seller GSTIN is not configured');
  const items = Array.isArray(order?.line_items) ? order.line_items : [];
  if (items.some((li: any) => !li?.properties?.some?.((p: any) => /hsn/i.test(p?.name)) && !li?.hsn)) notes.push('HSN/SAC codes missing on line items');
  if (!Array.isArray(order?.tax_lines) || order.tax_lines.length === 0) notes.push('No tax lines recorded by Shopify');
  if (!order?.billing_address && !order?.shipping_address) notes.push('No customer address');
  return notes;
}

/** Invoice email is allowed only once per order and only when the order's payment state permits it. */
export function invoiceEmailDecision(
  order: { financial_status?: string | null; payment_method?: PaymentMethod; cancelled_at?: string | null },
  alreadySent: boolean,
  policy: { enabled: boolean; sendForCodBeforePayment: boolean },
): { send: boolean; reason: string } {
  if (!policy.enabled) return { send: false, reason: 'invoice emails disabled until policy is confirmed' };
  if (alreadySent) return { send: false, reason: 'already sent' };
  if (order.cancelled_at) return { send: false, reason: 'order cancelled' };
  if (order.financial_status === 'paid') return { send: true, reason: 'paid' };
  if (order.payment_method === 'cod' && policy.sendForCodBeforePayment && order.financial_status === 'pending') return { send: true, reason: 'cod confirmation (marked unpaid)' };
  return { send: false, reason: `payment status ${order.financial_status ?? 'unknown'}` };
}
