// Magic Checkout step 5: ask Razorpay to complete checkout (it verifies the payment and creates the Shopify order).
// Single self-contained file for the Supabase editor. Writes nothing locally and sends no email.
// Needs secrets: MAGIC_CHECKOUT_ENABLED=true, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (optional: RAZORPAY_MAGIC_API_BASE, MAGIC_ALLOWED_ORIGINS).

class MagicCheckoutError extends Error {
  constructor(public code: string, message: string, public status = 400) { super(message); }
}

interface MagicEnv { keyId: string; keySecret?: string; apiBase: string }
type Fetcher = (url: string, init: RequestInit) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;

const RZP_PAYMENT_ID = /^pay_[A-Za-z0-9]{14}$/;
const RZP_ORDER_ID = /^order_[A-Za-z0-9]{14}$/;

function validateCompleteInput(body: unknown): { razorpay_payment_id: string; razorpay_order_id: string } {
  const b = body as any;
  if (typeof b?.razorpay_payment_id !== 'string' || !RZP_PAYMENT_ID.test(b.razorpay_payment_id)) throw new MagicCheckoutError('bad_input', 'razorpay_payment_id is invalid');
  if (typeof b?.razorpay_order_id !== 'string' || !RZP_ORDER_ID.test(b.razorpay_order_id)) throw new MagicCheckoutError('bad_input', 'razorpay_order_id is invalid');
  return { razorpay_payment_id: b.razorpay_payment_id, razorpay_order_id: b.razorpay_order_id };
}

function magicRequest(env: MagicEnv, path: string, body: unknown): { url: string; init: RequestInit } {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (env.keySecret) headers.Authorization = `Basic ${btoa(`${env.keyId}:${env.keySecret}`)}`;
  return { url: `${env.apiBase}${path}?key_id=${encodeURIComponent(env.keyId)}`, init: { method: 'POST', headers, body: JSON.stringify(body) } };
}

async function callMagic(fetcher: Fetcher, env: MagicEnv, path: string, body: unknown): Promise<any> {
  const { url, init } = magicRequest(env, path, body);
  let res;
  try { res = await fetcher(url, init); }
  catch { throw new MagicCheckoutError('upstream_unreachable', 'Could not reach Razorpay', 502); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Razorpay answers "Authorization Failed" until its team links the Shopify store to the MID.
    const msg = String(data?.error?.description ?? data?.error?.message ?? '');
    if (/authorization failed/i.test(msg)) throw new MagicCheckoutError('not_authorized', 'Magic Checkout is not authorized for this store yet', 503);
    throw new MagicCheckoutError('upstream_error', 'Razorpay rejected the request', 502);
  }
  return data;
}

async function runComplete(
  input: { razorpay_payment_id: string; razorpay_order_id: string },
  deps: { fetcher: Fetcher; env: MagicEnv },
) {
  const data = await callMagic(deps.fetcher, deps.env, '/1cc/shopify/complete', input);
  const url = typeof data?.order_status_url === 'string' ? data.order_status_url : null;
  let safeUrl: string | null = null;
  try { if (url && new URL(url).protocol === 'https:') safeUrl = url; } catch { /* leave null */ }
  // `shape` lists only key NAMES (never values) so a missing link can be diagnosed from the browser's Network tab. Remove once understood.
  return {
    orderStatusUrl: safeUrl,
    orderName: typeof data?.order_id === 'string' ? data.order_id : null,
    shape: { keys: Object.keys(data ?? {}), orderStatusUrlType: typeof data?.order_status_url },
  };
}

// ---- HTTP plumbing ----
const ALLOWED_ORIGINS = ['https://ankshaastra.in', 'https://www.ankshaastra.in', 'http://localhost:8080', 'http://localhost:5173'];
const VERCEL_ORIGIN = /^https:\/\/ankshaastra[a-z0-9-]*\.vercel\.app$/;

function originAllowed(origin: string): boolean {
  const extra = (Deno.env.get('MAGIC_ALLOWED_ORIGINS') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return ALLOWED_ORIGINS.includes(origin) || extra.includes(origin) || VERCEL_ORIGIN.test(origin);
}

function corsFor(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': originAllowed(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

const reply = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsFor(req), 'Content-Type': 'application/json' } });

function magicEnv(): MagicEnv {
  if (Deno.env.get('MAGIC_CHECKOUT_ENABLED') !== 'true') throw new MagicCheckoutError('disabled', 'Magic Checkout is not enabled', 503);
  const keyId = Deno.env.get('RAZORPAY_KEY_ID');
  if (!keyId) throw new MagicCheckoutError('not_configured', 'Magic Checkout is not configured', 503);
  return { keyId, keySecret: Deno.env.get('RAZORPAY_KEY_SECRET'), apiBase: Deno.env.get('RAZORPAY_MAGIC_API_BASE') ?? 'https://api.razorpay.com/v1' };
}

function errorReply(req: Request, e: unknown) {
  if (e instanceof MagicCheckoutError) return reply(req, e.status, { error: e.code, message: e.message });
  console.error('magic-checkout unexpected error'); // never log request bodies, keys or Razorpay responses
  return reply(req, 500, { error: 'internal', message: 'Something went wrong' });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsFor(req) });
  if (req.method !== 'POST') return reply(req, 405, { error: 'method_not_allowed' });
  try {
    const env = magicEnv();
    const input = validateCompleteInput(await req.json().catch(() => null));
    return reply(req, 200, await runComplete(input, { fetcher: fetch as any, env }));
  } catch (e) { return errorReply(req, e); }
});
