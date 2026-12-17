// Magic Checkout steps 1-2: read the real Shopify cart, create the Magic checkout id, then the Razorpay order id.
// Secrets stay here. Writes no orders. Disabled unless MAGIC_CHECKOUT_ENABLED=true.
import { MagicCheckoutError, runStart, validateStartInput, type StorefrontCartForMagic } from '../_shared/magic-checkout.ts';
import { corsFor, errorReply, magicEnv, reply } from '../_shared/magic-http.ts';

const CART_QUERY = `query($id: ID!){ cart(id: $id){ id note attributes { key value }
  lines(first: 60){ nodes { quantity merchandise { ... on ProductVariant { id availableForSale product { id } } } } } } }`;

async function fetchCart(cartId: string): Promise<StorefrontCartForMagic | null> {
  const domain = Deno.env.get('SHOPIFY_SHOP_DOMAIN') ?? 'qn7uc3-xk.myshopify.com';
  // The Storefront token is public (it already ships in the browser bundle), so fall back to it instead of failing.
  const token = Deno.env.get('SHOPIFY_STOREFRONT_TOKEN') ?? '50060c09f08682026210d5ef84d245d0';
  const res = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query: CART_QUERY, variables: { id: cartId } }),
  });
  if (!res.ok) throw new MagicCheckoutError('upstream_error', 'Could not read the cart', 502);
  const c = (await res.json())?.data?.cart;
  if (!c) return null;
  return {
    id: c.id, note: c.note || null,
    attributes: Object.fromEntries((c.attributes ?? []).map((a: any) => [a.key, a.value ?? ''])),
    lines: c.lines.nodes.map((l: any) => ({ quantity: l.quantity, variantGid: l.merchandise?.id, productGid: l.merchandise?.product?.id, available: !!l.merchandise?.availableForSale })),
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsFor(req) });
  if (req.method !== 'POST') return reply(req, 405, { error: 'method_not_allowed' });
  try {
    const env = magicEnv();
    const input = validateStartInput(await req.json().catch(() => null));
    return reply(req, 200, await runStart(input, { fetchCart, fetcher: fetch as any, env }));
  } catch (e) { return errorReply(req, e); }
});
