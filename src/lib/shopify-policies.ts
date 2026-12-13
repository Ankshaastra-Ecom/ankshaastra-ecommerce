export const SHOPIFY_STORE_DOMAIN = 'qn7uc3-xk.myshopify.com';
export const SHOPIFY_STOREFRONT_TOKEN = '50060c09f08682026210d5ef84d245d0';
const STOREFRONT_URL = `https://${SHOPIFY_STORE_DOMAIN}/api/2026-10/graphql.json`;

export const POLICY_PAGES = [
  { slug: 'refund-policy', field: 'refundPolicy', label: 'Refund Policy' },
  { slug: 'privacy-policy', field: 'privacyPolicy', label: 'Privacy Policy' },
  { slug: 'shipping-policy', field: 'shippingPolicy', label: 'Shipping Policy' },
  { slug: 'terms-of-service', field: 'termsOfService', label: 'Terms of Service' },
] as const;

export type PolicySlug = (typeof POLICY_PAGES)[number]['slug'];
export interface ShopPolicy { title: string; body: string; url?: string }

export function getPolicyPage(slug: string | undefined) {
  return POLICY_PAGES.find((p) => p.slug === slug);
}

export async function fetchShopPolicy(slug: PolicySlug): Promise<ShopPolicy | null> {
  const page = getPolicyPage(slug)!;
  const res = await fetch(STOREFRONT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN },
    body: JSON.stringify({ query: `{ shop { ${page.field} { title body url } } }` }),
  });
  if (!res.ok) throw new Error(`Shopify request failed (${res.status})`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data?.shop?.[page.field] ?? null;
}
