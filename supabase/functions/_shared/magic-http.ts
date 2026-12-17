// HTTP plumbing shared by the Magic Checkout functions.
import { MagicCheckoutError, type MagicEnv } from './magic-checkout.ts';

const ALLOWED_ORIGINS = [
  'https://ankshaastra.in', 'https://www.ankshaastra.in',
  'http://localhost:8080', 'http://localhost:5173',
];
// Vercel preview/production URLs of this project (e.g. ankshaastra-ecommerce-xyz.vercel.app).
const VERCEL_ORIGIN = /^https:\/\/ankshaastra[a-z0-9-]*\.vercel\.app$/;

function originAllowed(origin: string): boolean {
  const extra = (Deno.env.get('MAGIC_ALLOWED_ORIGINS') ?? '').split(',').map(s => s.trim()).filter(Boolean);
  return ALLOWED_ORIGINS.includes(origin) || extra.includes(origin) || VERCEL_ORIGIN.test(origin);
}

export function corsFor(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': originAllowed(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    Vary: 'Origin',
  };
}

export const reply = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsFor(req), 'Content-Type': 'application/json' } });

/** Feature flag lives on the server too: with it off, the functions refuse to talk to Razorpay at all. */
export function magicEnv(): MagicEnv {
  if (Deno.env.get('MAGIC_CHECKOUT_ENABLED') !== 'true') throw new MagicCheckoutError('disabled', 'Magic Checkout is not enabled', 503);
  const keyId = Deno.env.get('RAZORPAY_KEY_ID');
  if (!keyId) throw new MagicCheckoutError('not_configured', 'Magic Checkout is not configured', 503);
  return { keyId, keySecret: Deno.env.get('RAZORPAY_KEY_SECRET'), apiBase: Deno.env.get('RAZORPAY_MAGIC_API_BASE') ?? 'https://api.razorpay.com/v1' };
}

export function errorReply(req: Request, e: unknown) {
  if (e instanceof MagicCheckoutError) return reply(req, e.status, { error: e.code, message: e.message });
  console.error('magic-checkout unexpected error'); // never log request bodies, keys or Razorpay responses
  return reply(req, 500, { error: 'internal', message: 'Something went wrong' });
}
