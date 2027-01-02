
// import { SHOPIFY_STORE_DOMAIN, SHOPIFY_STOREFRONT_TOKEN } from '@/lib/shopify-policies';

// export const SHOPIFY_API_VERSION = '2026-10';
// const STOREFRONT_URL = `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;

// export interface Money { amount: string; currencyCode: string }
// export interface ShopifyVariant {
//   id: string;
//   title: string;
//   availableForSale: boolean;
//   price: Money;
//   compareAtPrice: Money | null;
//   selectedOptions: { name: string; value: string }[];
// }
// export interface ShopifyProduct {
//   id: string;
//   handle: string;
//   title: string;
//   availableForSale: boolean;
//   /** Plain-text and HTML descriptions exactly as stored in Shopify admin (may be empty). */
//   description: string;
//   descriptionHtml: string;
//   options: { name: string; values: string[] }[];
//   variants: ShopifyVariant[];
//   /** Shopify's own gallery, in the order set in Shopify admin (Product media). Optional: older callers/tests omit it. */
//   images?: ShopifyImage[];
// }
// export interface ShopifyImage { url: string; altText: string | null }

// export class StorefrontError extends Error {}

// export async function storefrontRequest<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
//   const res = await fetch(STOREFRONT_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN },
//     body: JSON.stringify({ query, variables }),
//   });
//   if (res.status === 402) throw new StorefrontError('Shopify store needs an active plan before it can sell.');
//   if (!res.ok) throw new StorefrontError(`Shopify request failed (${res.status})`);
//   const json = await res.json();
//   if (json.errors?.length) throw new StorefrontError(json.errors.map((e: any) => e.message).join(', '));
//   return json.data as T;
// }

// const PRODUCTS_QUERY = `
//   query Products($cursor: String) {
//     products(first: 100, after: $cursor) {
//       pageInfo { hasNextPage endCursor }
//       nodes {
//         id handle title availableForSale description descriptionHtml
//         options { name optionValues { name } }
//         images(first: 20) { nodes { url altText } }
//         variants(first: 100) { nodes { id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } selectedOptions { name value } } }
//       }
//     }
//   }`;

// /** Fetches every catalog page; Shopify returns at most 100 products per page. */
// export async function fetchAllShopifyProducts(): Promise<ShopifyProduct[]> {
//   const all: ShopifyProduct[] = [];
//   let cursor: string | null = null;
//   for (let page = 0; page < 50; page++) {
//     const data: any = await storefrontRequest(PRODUCTS_QUERY, { cursor });
//     for (const n of data.products.nodes) {
//       all.push({
//         id: n.id, handle: n.handle, title: n.title, availableForSale: n.availableForSale,
//         description: n.description ?? '', descriptionHtml: n.descriptionHtml ?? '',
//         options: n.options.map((o: any) => ({ name: o.name, values: o.optionValues.map((v: any) => v.name) })),
//         variants: n.variants.nodes,
//         images: (n.images?.nodes ?? []).filter((i: any) => i?.url).map((i: any) => ({ url: i.url, altText: i.altText ?? null })),
//       });
//     }
//     if (!data.products.pageInfo.hasNextPage) break;
//     cursor = data.products.pageInfo.endCursor;
//   }
//   return all;
// }

// // ---------- Matching local editorial products to Shopify products ----------

// export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// /**
//  * Confirmed local-name -> Shopify product ID mappings. Keyed by the exact local catalog name,
//  * so the mapping must be resolved before any display name is replaced.
//  * An explicit mapping never falls back to fuzzy matching: if the ID is missing from the catalog the product is unmatched.
//  */
// export const SHOPIFY_PRODUCT_ID_OVERRIDES: Record<string, string> = {
//   'Vijay Gati White Vastu Painting': 'gid://shopify/Product/15576197595351',
//   // Pinned to the Active listing "Vyapar Samridhi Vastu Painting - Business Profits". Do NOT point this at the Draft
//   // "... - Goddess Lakshmi for Wealth & Prosperity" listing (gid://shopify/Product/15576197562583): the Storefront API does
//   // not return Draft products, so the page loses its title, description and stock (shown as "Out of Stock").
//   'Vyapar Samridhi Vastu Painting': 'gid://shopify/Product/15576195399895',
//   // Active listing, handle kamdhenu-vatsalya-nourished-abundant-home. Pinned by ID, never matched by title.
//   'Kamdhenu Vatsalya - Nourished & Abundant Home': 'gid://shopify/Product/15576193138903',
// };

// /** Exact handle or title first, then a handle that starts with the product name (Shopify adds subtitles such as "-global-trade"). */
// export function findShopifyProduct(name: string, catalog: ShopifyProduct[]): ShopifyProduct | undefined {
//   const mappedId = SHOPIFY_PRODUCT_ID_OVERRIDES[name];
//   if (mappedId) return catalog.find(p => p.id === mappedId);
//   const slug = slugify(name);
//   const short = slug.replace(/-vastu-painting$/, '');
//   return catalog.find(p => p.handle === slug || slugify(p.title) === slug)
//     ?? catalog.find(p => p.handle.startsWith(`${slug}-`))
//     ?? (short !== slug ? catalog.find(p => p.handle === short || p.handle.startsWith(`${short}-`)) : undefined);
// }

// export const optionKind = (name: string): 'size' | 'frame' | null =>
//   /size|dimension/i.test(name) ? 'size' : /fram|finish/i.test(name) ? 'frame' : null;

// /** "12 x 8 inch", "8x12" and "8 X 12" are the same canvas: compare sorted dimensions. */
// export const normalizeSize = (v: string) => (v.match(/\d+(\.\d+)?/g) ?? []).map(Number).sort((a, b) => a - b).join('x');

// export const normalizeFrame = (v: string) => {
//   const s = v.toLowerCase();
//   if (s.includes('roll')) return 'rolled';
//   if (s.includes('gallery')) return 'gallery-wrap';
//   for (const c of ['black', 'white', 'brown']) if (s.includes(c)) return `floating-${c}`;
//   if (s.includes('gold')) return 'floating-golden';
//   return s.trim();
// };

// /** Picks the Shopify variant whose size and framing options match the shopper's choice, whatever the option is called. */
// export function findVariant(product: ShopifyProduct, choice: { size?: string; frame?: string }): ShopifyVariant | undefined {
//   if (!choice.size && !choice.frame) return product.variants.length === 1 ? product.variants[0] : undefined;
//   return product.variants.find(v => v.selectedOptions.every(o => {
//     const kind = optionKind(o.name);
//     if (kind === 'size') return !choice.size || normalizeSize(o.value) === normalizeSize(choice.size);
//     if (kind === 'frame') return !choice.frame || normalizeFrame(o.value) === normalizeFrame(choice.frame);
//     return true;
//   }));
// }

// // ---------- Cart API ----------

// export interface ShopifyCartLine {
//   id: string;
//   quantity: number;
//   merchandiseId: string;
//   variantTitle: string;
//   productTitle: string;
//   productHandle: string;
//   available: boolean;
//   unitPrice: Money;
//   lineTotal: Money;
// }
// export interface ShopifyCart {
//   id: string;
//   checkoutUrl: string;
//   totalQuantity: number;
//   subtotal: Money;
//   total: Money;
//   totalTax: Money | null;
//   discountCodes: { code: string; applicable: boolean }[];
//   discountTotal: number;
//   lines: ShopifyCartLine[];
// }

// const CART_FIELDS = `
//   id checkoutUrl totalQuantity
//   cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
//   discountCodes { code applicable }
//   discountAllocations { discountedAmount { amount currencyCode } }
//   lines(first: 100) { nodes {
//     id quantity
//     cost { amountPerQuantity { amount currencyCode } totalAmount { amount currencyCode } }
//     discountAllocations { discountedAmount { amount currencyCode } }
//     merchandise { ... on ProductVariant { id title availableForSale product { title handle } } }
//   } }`;

// export function parseCart(c: any): ShopifyCart | null {
//   if (!c) return null;
//   const lines = c.lines.nodes.map((l: any) => ({
//     id: l.id, quantity: l.quantity, merchandiseId: l.merchandise.id, variantTitle: l.merchandise.title,
//     productTitle: l.merchandise.product.title, productHandle: l.merchandise.product.handle,
//     available: l.merchandise.availableForSale, unitPrice: l.cost.amountPerQuantity, lineTotal: l.cost.totalAmount,
//   }));
//   const sum = (allocs: any[] = []) => allocs.reduce((s, a) => s + Number(a.discountedAmount.amount), 0);
//   const discountTotal = sum(c.discountAllocations) + c.lines.nodes.reduce((s: number, l: any) => s + sum(l.discountAllocations), 0);
//   return {
//     id: c.id, checkoutUrl: c.checkoutUrl, totalQuantity: c.totalQuantity,
//     subtotal: c.cost.subtotalAmount, total: c.cost.totalAmount, totalTax: null,
//     discountCodes: c.discountCodes ?? [], discountTotal, lines,
//   };
// }

// const userErrorText = (errs: any[]) => errs.map(e => e.message).join(', ');
// export const isMissingCartError = (msg: string) => /cart not found|does not exist|invalid id/i.test(msg);

// async function cartMutation(name: string, query: string, variables: Record<string, unknown>): Promise<ShopifyCart> {
//   const data: any = await storefrontRequest(query, variables);
//   const result = data[name];
//   if (result.userErrors?.length) throw new StorefrontError(userErrorText(result.userErrors));
//   const cart = parseCart(result.cart);
//   if (!cart) throw new StorefrontError('Cart not found');
//   return cart;
// }

// export const getCart = async (id: string) =>
//   parseCart((await storefrontRequest<any>(`query($id: ID!){ cart(id: $id){ ${CART_FIELDS} } }`, { id })).cart);

// export interface BuyerIdentity { email?: string; phone?: string; countryCode?: string }

// export const createCart = (lines: { merchandiseId: string; quantity: number }[], buyerIdentity?: BuyerIdentity) =>
//   cartMutation('cartCreate', `mutation($input: CartInput!){ cartCreate(input: $input){ cart { ${CART_FIELDS} } userErrors { field message } } }`,
//     { input: { lines, ...(buyerIdentity ? { buyerIdentity } : {}) } });

// export const addCartLines = (cartId: string, lines: { merchandiseId: string; quantity: number }[]) =>
//   cartMutation('cartLinesAdd', `mutation($cartId: ID!, $lines: [CartLineInput!]!){ cartLinesAdd(cartId: $cartId, lines: $lines){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lines });

// export const updateCartLines = (cartId: string, lines: { id: string; quantity: number }[]) =>
//   cartMutation('cartLinesUpdate', `mutation($cartId: ID!, $lines: [CartLineUpdateInput!]!){ cartLinesUpdate(cartId: $cartId, lines: $lines){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lines });

// export const removeCartLines = (cartId: string, lineIds: string[]) =>
//   cartMutation('cartLinesRemove', `mutation($cartId: ID!, $lineIds: [ID!]!){ cartLinesRemove(cartId: $cartId, lineIds: $lineIds){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lineIds });

// export const updateDiscountCodes = (cartId: string, discountCodes: string[]) =>
//   cartMutation('cartDiscountCodesUpdate', `mutation($cartId: ID!, $discountCodes: [String!]!){ cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, discountCodes });

// export const updateBuyerIdentity = (cartId: string, buyerIdentity: BuyerIdentity) =>
//   cartMutation('cartBuyerIdentityUpdate', `mutation($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!){ cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, buyerIdentity });

// /** Shopify's hosted checkout needs this channel parameter to open without the storefront password. */
// export function checkoutUrlFor(url: string) {
//   try { const u = new URL(url); u.searchParams.set('channel', 'online_store'); return u.toString(); } catch { return url; }
// }

// export const formatMoney = (m: Money | number, currency = 'INR') => {
//   const amount = typeof m === 'number' ? m : Number(m.amount);
//   const code = typeof m === 'number' ? currency : m.currencyCode;
//   return new Intl.NumberFormat('en-IN', { style: 'currency', currency: code, maximumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);
// };

// /**
//  * Asks Shopify for a checkout URL carrying the visitor's cookie choice (encoded by Shopify in `_cs`).
//  * With no choice made, or on any error, the cart's existing URL is used unchanged.
//  */
// export async function checkoutUrlWithConsent(cart: { id: string; checkoutUrl: string }, consent: 'accepted' | 'declined' | null) {
//   if (!consent) return cart.checkoutUrl;
//   const ok = consent === 'accepted';
//   try {
//     const data: any = await storefrontRequest(
//       `query($id: ID!) @inContext(visitorConsent: { analytics: ${ok}, marketing: ${ok} }) { cart(id: $id) { checkoutUrl } }`, { id: cart.id });
//     return (data?.cart?.checkoutUrl as string) || cart.checkoutUrl;
//   } catch { return cart.checkoutUrl; }
// }

// /** Indian numbers given without a country code are sent in E.164 form. */
// export function toE164(phone?: string | null) {
//   if (!phone) return undefined;
//   const d = phone.replace(/\D/g, '');
//   if (/^\+\d{8,15}$/.test(phone.trim())) return phone.trim();
//   if (d.length === 10) return `+91${d}`;
//   if (d.length === 12 && d.startsWith('91')) return `+${d}`;
//   return undefined;
// }


import { SHOPIFY_STORE_DOMAIN, SHOPIFY_STOREFRONT_TOKEN } from '@/lib/shopify-policies';

export const SHOPIFY_API_VERSION = '2026-10';
const STOREFRONT_URL = `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;

export interface Money { amount: string; currencyCode: string }
export interface ShopifyVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  compareAtPrice: Money | null;
  selectedOptions: { name: string; value: string }[];
}
export interface ShopifyProduct {
  productType?: string;
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  /** Plain-text and HTML descriptions exactly as stored in Shopify admin (may be empty). */
  description: string;
  descriptionHtml: string;
  options: { name: string; values: string[] }[];
  variants: ShopifyVariant[];
  /** Shopify's own gallery, in the order set in Shopify admin (Product media). Optional: older callers/tests omit it. */
  images?: ShopifyImage[];
}
export interface ShopifyImage { url: string; altText: string | null }

export class StorefrontError extends Error {}

export async function storefrontRequest<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(STOREFRONT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 402) throw new StorefrontError('Shopify store needs an active plan before it can sell.');
  if (!res.ok) throw new StorefrontError(`Shopify request failed (${res.status})`);
  const json = await res.json();
  if (json.errors?.length) throw new StorefrontError(json.errors.map((e: any) => e.message).join(', '));
  return json.data as T;
}

const PRODUCTS_QUERY = `
  query Products($cursor: String) {
    products(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id handle title productType availableForSale description descriptionHtml
        options { name optionValues { name } }
        images(first: 20) { nodes { url altText } }
        variants(first: 100) { nodes { id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } selectedOptions { name value } } }
      }
    }
  }`;

/** Fetches every catalog page; Shopify returns at most 100 products per page. */
export async function fetchAllShopifyProducts(): Promise<ShopifyProduct[]> {
  const all: ShopifyProduct[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 50; page++) {
    const data: any = await storefrontRequest(PRODUCTS_QUERY, { cursor });
    for (const n of data.products.nodes) {
      all.push({
        id: n.id, handle: n.handle, title: n.title, productType: n.productType ?? '', availableForSale: n.availableForSale,
        description: n.description ?? '', descriptionHtml: n.descriptionHtml ?? '',
        options: n.options.map((o: any) => ({ name: o.name, values: o.optionValues.map((v: any) => v.name) })),
        variants: n.variants.nodes,
        images: (n.images?.nodes ?? []).filter((i: any) => i?.url).map((i: any) => ({ url: i.url, altText: i.altText ?? null })),
      });
    }
    if (!data.products.pageInfo.hasNextPage) break;
    cursor = data.products.pageInfo.endCursor;
  }
  return all;
}

// ---------- Matching local editorial products to Shopify products ----------

export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Confirmed local-name -> Shopify product ID mappings. Keyed by the exact local catalog name,
 * so the mapping must be resolved before any display name is replaced.
 * An explicit mapping never falls back to fuzzy matching: if the ID is missing from the catalog the product is unmatched.
 */
export const SHOPIFY_PRODUCT_ID_OVERRIDES: Record<string, string> = {
  'Vijay Gati White Vastu Painting': 'gid://shopify/Product/15576197595351',
  // Pinned to the Active listing "Vyapar Samridhi Vastu Painting - Business Profits". Do NOT point this at the Draft
  // "... - Goddess Lakshmi for Wealth & Prosperity" listing (gid://shopify/Product/15576197562583): the Storefront API does
  // not return Draft products, so the page loses its title, description and stock (shown as "Out of Stock").
  'Vyapar Samridhi Vastu Painting': 'gid://shopify/Product/15576195399895',
  // Active listing, handle kamdhenu-vatsalya-nourished-abundant-home. Pinned by ID, never matched by title.
  'Kamdhenu Vatsalya - Nourished & Abundant Home': 'gid://shopify/Product/15576193138903',
};

/** Exact handle or title first, then a handle that starts with the product name (Shopify adds subtitles such as "-global-trade"). */
export function findShopifyProduct(name: string, catalog: ShopifyProduct[]): ShopifyProduct | undefined {
  const mappedId = SHOPIFY_PRODUCT_ID_OVERRIDES[name];
  if (mappedId) return catalog.find(p => p.id === mappedId);
  const slug = slugify(name);
  const short = slug.replace(/-vastu-painting$/, '');
  return catalog.find(p => p.handle === slug || slugify(p.title) === slug)
    ?? catalog.find(p => p.handle.startsWith(`${slug}-`))
    ?? (short !== slug ? catalog.find(p => p.handle === short || p.handle.startsWith(`${short}-`)) : undefined);
}

export const optionKind = (name: string): 'size' | 'frame' | null =>
  /size|dimension/i.test(name) ? 'size' : /fram|finish/i.test(name) ? 'frame' : null;

/** "12 x 8 inch", "8x12" and "8 X 12" are the same canvas: compare sorted dimensions. */
export const normalizeSize = (v: string) => (v.match(/\d+(\.\d+)?/g) ?? []).map(Number).sort((a, b) => a - b).join('x');

export const normalizeFrame = (v: string) => {
  const s = v.toLowerCase();
  if (s.includes('roll')) return 'rolled';
  if (s.includes('gallery')) return 'gallery-wrap';
  for (const c of ['black', 'white', 'brown']) if (s.includes(c)) return `floating-${c}`;
  if (s.includes('gold')) return 'floating-golden';
  return s.trim();
};

/** Picks the Shopify variant whose size and framing options match the shopper's choice, whatever the option is called. */
export function findVariant(product: ShopifyProduct, choice: { size?: string; frame?: string }): ShopifyVariant | undefined {
  if (!choice.size && !choice.frame) return product.variants.length === 1 ? product.variants[0] : undefined;
  return product.variants.find(v => v.selectedOptions.every(o => {
    const kind = optionKind(o.name);
    if (kind === 'size') return !choice.size || normalizeSize(o.value) === normalizeSize(choice.size);
    if (kind === 'frame') return !choice.frame || normalizeFrame(o.value) === normalizeFrame(choice.frame);
    return true;
  }));
}

// ---------- Cart API ----------

export interface ShopifyCartLine {
  id: string;
  quantity: number;
  merchandiseId: string;
  variantTitle: string;
  productTitle: string;
  productHandle: string;
  available: boolean;
  unitPrice: Money;
  lineTotal: Money;
}
export interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  subtotal: Money;
  total: Money;
  totalTax: Money | null;
  discountCodes: { code: string; applicable: boolean }[];
  discountTotal: number;
  lines: ShopifyCartLine[];
}

const CART_FIELDS = `
  id checkoutUrl totalQuantity
  cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
  discountCodes { code applicable }
  discountAllocations { discountedAmount { amount currencyCode } }
  lines(first: 100) { nodes {
    id quantity
    cost { amountPerQuantity { amount currencyCode } totalAmount { amount currencyCode } }
    discountAllocations { discountedAmount { amount currencyCode } }
    merchandise { ... on ProductVariant { id title availableForSale product { title handle } } }
  } }`;

export function parseCart(c: any): ShopifyCart | null {
  if (!c) return null;
  const lines = c.lines.nodes.map((l: any) => ({
    id: l.id, quantity: l.quantity, merchandiseId: l.merchandise.id, variantTitle: l.merchandise.title,
    productTitle: l.merchandise.product.title, productHandle: l.merchandise.product.handle,
    available: l.merchandise.availableForSale, unitPrice: l.cost.amountPerQuantity, lineTotal: l.cost.totalAmount,
  }));
  const sum = (allocs: any[] = []) => allocs.reduce((s, a) => s + Number(a.discountedAmount.amount), 0);
  const discountTotal = sum(c.discountAllocations) + c.lines.nodes.reduce((s: number, l: any) => s + sum(l.discountAllocations), 0);
  return {
    id: c.id, checkoutUrl: c.checkoutUrl, totalQuantity: c.totalQuantity,
    subtotal: c.cost.subtotalAmount, total: c.cost.totalAmount, totalTax: null,
    discountCodes: c.discountCodes ?? [], discountTotal, lines,
  };
}

const userErrorText = (errs: any[]) => errs.map(e => e.message).join(', ');
export const isMissingCartError = (msg: string) => /cart not found|does not exist|invalid id/i.test(msg);

async function cartMutation(name: string, query: string, variables: Record<string, unknown>): Promise<ShopifyCart> {
  const data: any = await storefrontRequest(query, variables);
  const result = data[name];
  if (result.userErrors?.length) throw new StorefrontError(userErrorText(result.userErrors));
  const cart = parseCart(result.cart);
  if (!cart) throw new StorefrontError('Cart not found');
  return cart;
}

export const getCart = async (id: string) =>
  parseCart((await storefrontRequest<any>(`query($id: ID!){ cart(id: $id){ ${CART_FIELDS} } }`, { id })).cart);

export interface BuyerIdentity { email?: string; phone?: string; countryCode?: string }

export const createCart = (lines: { merchandiseId: string; quantity: number }[], buyerIdentity?: BuyerIdentity) =>
  cartMutation('cartCreate', `mutation($input: CartInput!){ cartCreate(input: $input){ cart { ${CART_FIELDS} } userErrors { field message } } }`,
    { input: { lines, ...(buyerIdentity ? { buyerIdentity } : {}) } });

export const addCartLines = (cartId: string, lines: { merchandiseId: string; quantity: number }[]) =>
  cartMutation('cartLinesAdd', `mutation($cartId: ID!, $lines: [CartLineInput!]!){ cartLinesAdd(cartId: $cartId, lines: $lines){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lines });

export const updateCartLines = (cartId: string, lines: { id: string; quantity: number }[]) =>
  cartMutation('cartLinesUpdate', `mutation($cartId: ID!, $lines: [CartLineUpdateInput!]!){ cartLinesUpdate(cartId: $cartId, lines: $lines){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lines });

export const removeCartLines = (cartId: string, lineIds: string[]) =>
  cartMutation('cartLinesRemove', `mutation($cartId: ID!, $lineIds: [ID!]!){ cartLinesRemove(cartId: $cartId, lineIds: $lineIds){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lineIds });

export const updateDiscountCodes = (cartId: string, discountCodes: string[]) =>
  cartMutation('cartDiscountCodesUpdate', `mutation($cartId: ID!, $discountCodes: [String!]!){ cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, discountCodes });

export const updateBuyerIdentity = (cartId: string, buyerIdentity: BuyerIdentity) =>
  cartMutation('cartBuyerIdentityUpdate', `mutation($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!){ cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity){ cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, buyerIdentity });

/** Shopify's hosted checkout needs this channel parameter to open without the storefront password. */
export function checkoutUrlFor(url: string) {
  try { const u = new URL(url); u.searchParams.set('channel', 'online_store'); return u.toString(); } catch { return url; }
}

export const formatMoney = (m: Money | number, currency = 'INR') => {
  const amount = typeof m === 'number' ? m : Number(m.amount);
  const code = typeof m === 'number' ? currency : m.currencyCode;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: code, maximumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);
};

/**
 * Asks Shopify for a checkout URL carrying the visitor's cookie choice (encoded by Shopify in `_cs`).
 * With no choice made, or on any error, the cart's existing URL is used unchanged.
 */
export async function checkoutUrlWithConsent(cart: { id: string; checkoutUrl: string }, consent: 'accepted' | 'declined' | null) {
  if (!consent) return cart.checkoutUrl;
  const ok = consent === 'accepted';
  try {
    const data: any = await storefrontRequest(
      `query($id: ID!) @inContext(visitorConsent: { analytics: ${ok}, marketing: ${ok} }) { cart(id: $id) { checkoutUrl } }`, { id: cart.id });
    return (data?.cart?.checkoutUrl as string) || cart.checkoutUrl;
  } catch { return cart.checkoutUrl; }
}

/** Indian numbers given without a country code are sent in E.164 form. */
export function toE164(phone?: string | null) {
  if (!phone) return undefined;
  const d = phone.replace(/\D/g, '');
  if (/^\+\d{8,15}$/.test(phone.trim())) return phone.trim();
  if (d.length === 10) return `+91${d}`;
  if (d.length === 12 && d.startsWith('91')) return `+${d}`;
  return undefined;
}
