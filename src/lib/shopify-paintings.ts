import { PAINTING_FRAMES, PAINTING_SIZES, type PaintingSize, type Product } from '@/data/products';
import { findShopifyProduct, normalizeFrame, normalizeSize, optionKind, type ShopifyProduct } from '@/lib/shopify-storefront';

/** Ids of paintings that exist only in Shopify. */
export const SHOPIFY_PAINTING_PREFIX = 'vps-';

/** The same four canvas sizes and four floating frames the built-in paintings offer. */
const SIZES = PAINTING_SIZES.slice(2);
const FRAMES = PAINTING_FRAMES.filter(f => f.id.startsWith('floating-'));

const isPainting = (sp: ShopifyProduct) => /painting/i.test(`${sp.productType ?? ''} ${sp.title}`);

function toProduct(sp: ShopifyProduct): Product | undefined {
  const variants = sp.variants.map(v => ({
    price: Number(v.price.amount),
    size: v.selectedOptions.find(o => optionKind(o.name) === 'size')?.value ?? '',
    frame: normalizeFrame(v.selectedOptions.find(o => optionKind(o.name) === 'frame')?.value ?? ''),
  }));
  const frames = FRAMES.filter(f => variants.some(v => v.frame === normalizeFrame(f.name)));
  const sizes: PaintingSize[] = SIZES.flatMap(base => {
    const matches = variants.filter(v => normalizeSize(v.size) === normalizeSize(base.label) && frames.some(f => normalizeFrame(f.name) === v.frame));
    if (!matches.length) return [];
    const prices = { ...base.prices };
    frames.forEach(f => { const m = matches.find(v => v.frame === normalizeFrame(f.name)); if (m) prices[f.id] = m.price; });
    return [{ label: matches[0].size, price: Math.min(...matches.map(m => m.price)), prices }];
  });
  // Without a matching size and frame there is nothing a shopper could safely choose.
  if (!sizes.length) return undefined;
  const images = (sp.images ?? []).map(i => i.url).filter(Boolean);
  return {
    id: `${SHOPIFY_PAINTING_PREFIX}${sp.handle}`,
    name: sp.title,
    editorialName: sp.handle, // matched back to Shopify by its exact handle
    category: 'vastu-paintings',
    price: sizes[0].price,
    image: images[0] ?? '',
    images,
    rating: 0,
    reviews: 0,
    description: sp.description,
    benefits: [],
    specifications: {},
    inStock: sp.availableForSale,
    sizeOptions: sizes,
    frameOptions: frames,
    galleryFromShopify: true,
  };
}

/** Paintings in Shopify that no built-in product already represents. */
export function shopifyOnlyPaintings(local: Product[], catalog: ShopifyProduct[]): Product[] {
  const taken = new Set(local.map(p => findShopifyProduct(p.editorialName ?? p.name, catalog)?.id));
  return catalog.filter(sp => !taken.has(sp.id) && isPainting(sp)).flatMap(sp => toProduct(sp) ?? []);
}
