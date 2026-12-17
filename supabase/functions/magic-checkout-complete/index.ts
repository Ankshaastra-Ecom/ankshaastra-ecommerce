// Magic Checkout step 5: ask Razorpay to complete checkout (it verifies the payment and creates the Shopify order).
// Writes nothing locally and sends no email: the local order and the single invoice email still come from
// shopify-webhook -> shopify_* tables, so a retry here cannot duplicate either.
import { runComplete, validateCompleteInput } from '../_shared/magic-checkout.ts';
import { corsFor, errorReply, magicEnv, reply } from '../_shared/magic-http.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsFor(req) });
  if (req.method !== 'POST') return reply(req, 405, { error: 'method_not_allowed' });
  try {
    const env = magicEnv();
    const input = validateCompleteInput(await req.json().catch(() => null));
    return reply(req, 200, await runComplete(input, { fetcher: fetch as any, env }));
  } catch (e) { return errorReply(req, e); }
});
