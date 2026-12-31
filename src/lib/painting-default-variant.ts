import type { PaintingFrameId, Product } from '@/data/products';
import { normalizeFrame, normalizeSize, optionKind, type ShopifyProduct, type ShopifyVariant } from '@/lib/shopify-storefront';

/** Loading and unmatched products start on the first black floating-frame option until Shopify supplies the cheapest variant. */
export const DEFAULT_PAINTING_SIZE_INDEX = 0;
export const DEFAULT_PAINTING_FRAME: PaintingFrameId = 'floating-black';

export interface PaintingSelection {
  sizeIndex: number;
  frameId: PaintingFrameId;
  /** Undefined when Shopify has no variant for this size and frame. */
  variant?: ShopifyVariant;
  available: boolean;
}

/** Shopify variant IDs travel in links as their numeric tail. */
export const variantNumericId = (gid: string) => gid.split('/').pop()!.split('?')[0];

/** Exact match only: a variant without a recognised size and frame value is never offered as one. */
export function paintingVariantFor(product: Product, sp: ShopifyProduct | undefined, sizeIndex: number, frameId: PaintingFrameId) {
  const size = product.sizeOptions?.[sizeIndex];
  const frame = product.frameOptions?.find(f => f.id === frameId);
  if (!sp || !size || !frame) return undefined;
  return sp.variants.find(variant => {
    const place = locateVariant(product, variant);
    return place?.sizeIndex === sizeIndex && place.frameId === frameId;
  });
}

/** Maps a Shopify variant back to the size and frame shown in the selectors. */
function locateVariant(product: Product, variant: ShopifyVariant) {
  const value = (kind: 'size' | 'frame') => variant.selectedOptions.find(o => optionKind(o.name) === kind)?.value;
  const size = value('size');
  const frame = value('frame');
  if (!size || !frame) return undefined;
  const sizeIndex = product.sizeOptions?.findIndex(s => normalizeSize(s.label) === normalizeSize(size)) ?? -1;
  const frameId = product.frameOptions?.find(f => normalizeFrame(f.name) === normalizeFrame(frame))?.id;
  return sizeIndex >= 0 && frameId ? { sizeIndex, frameId } : undefined;
}

/**
 * One resolver for cards and the product page.
 * 1. A variant named in the link wins, even when sold out, so a link never opens a different variant.
 * 2. Otherwise the first catalog size (17×23) in Black Floating Frame is the default whenever it can be bought.
 * 3. If that option is sold out, the lowest-priced available variant is the fallback; equal prices use catalog order.
 * 4. When nothing can be bought, the intended 17×23 Black Floating Frame options remain selected and marked unavailable.
 */
export function resolvePaintingSelection(product: Product, sp: ShopifyProduct | undefined, requestedVariantId?: string | null): PaintingSelection | undefined {
  const sizes = product.sizeOptions;
  const frames = product.frameOptions;
  if (!sizes?.length || !frames?.length) return undefined;

  if (requestedVariantId && sp) {
    const requested = sp.variants.find(v => v.id === requestedVariantId || variantNumericId(v.id) === requestedVariantId);
    const place = requested && locateVariant(product, requested);
    if (requested && place) return { ...place, variant: requested, available: requested.availableForSale };
  }

  const intendedVariant = paintingVariantFor(product, sp, DEFAULT_PAINTING_SIZE_INDEX, DEFAULT_PAINTING_FRAME);
  if (intendedVariant?.availableForSale) {
    return { sizeIndex: DEFAULT_PAINTING_SIZE_INDEX, frameId: DEFAULT_PAINTING_FRAME, variant: intendedVariant, available: true };
  }

  let cheapestAvailable: PaintingSelection | undefined;
  let cheapestUnavailable: PaintingSelection | undefined;
  for (let sizeIndex = 0; sizeIndex < sizes.length; sizeIndex++) {
    for (const frame of frames) {
      const variant = paintingVariantFor(product, sp, sizeIndex, frame.id);
      if (!variant) continue;
      const candidate = { sizeIndex, frameId: frame.id, variant, available: variant.availableForSale };
      const current = variant.availableForSale ? cheapestAvailable : cheapestUnavailable;
      if (!current || Number(variant.price.amount) < Number(current.variant!.price.amount)) {
        if (variant.availableForSale) cheapestAvailable = candidate;
        else cheapestUnavailable = candidate;
      }
    }
  }
  return cheapestAvailable ?? (intendedVariant ? {
    sizeIndex: DEFAULT_PAINTING_SIZE_INDEX,
    frameId: DEFAULT_PAINTING_FRAME,
    variant: intendedVariant,
    available: false,
  } : cheapestUnavailable) ?? {
    sizeIndex: DEFAULT_PAINTING_SIZE_INDEX,
    frameId: DEFAULT_PAINTING_FRAME,
    variant: intendedVariant,
    available: false,
  };
}

/**
 * What the selectors offer: sizes with at least one Shopify variant, and frames that exist for the chosen size.
 * Sold-out variants still exist and stay listed. `sp` undefined (Shopify unreachable) keeps every local option.
 */
export function listedPaintingOptions(product: Product, sp: ShopifyProduct | undefined, sizeIndex: number) {
  const frames = product.frameOptions ?? [];
  const sizes = (product.sizeOptions ?? []).map((size, index) => ({ size, index }));
  if (!sp) return { sizes, frames };
  return {
    sizes: sizes.filter(({ index }) => frames.some(frame => paintingVariantFor(product, sp, index, frame.id))),
    frames: frames.filter(frame => paintingVariantFor(product, sp, sizeIndex, frame.id)),
  };
}

/** The variant a size leads to: the current frame when that pair exists, else the first frame that does (one in stock first). */
export function variantForSize(product: Product, sp: ShopifyProduct | undefined, sizeIndex: number, frameId: PaintingFrameId) {
  const current = paintingVariantFor(product, sp, sizeIndex, frameId);
  if (current) return current;
  const others = (product.frameOptions ?? []).map(f => paintingVariantFor(product, sp, sizeIndex, f.id)).filter((v): v is ShopifyVariant => !!v);
  return others.find(v => v.availableForSale) ?? others[0];
}

/** "17×23 inches · Black Floating Frame": Shopify's frame value and the selector's normalized canvas dimensions. */
export function paintingVariantCaption(product: Product, selection: PaintingSelection | undefined) {
  if (!selection?.variant) return '';
  const dims = product.sizeOptions?.[selection.sizeIndex]?.label.match(/\d+(\.\d+)?/g) ?? [];
  const frame = selection.variant.selectedOptions.find(o => optionKind(o.name) === 'frame')?.value.trim();
  return [dims.length ? `${dims.join('×')} inches` : '', frame].filter(Boolean).join(' · ');
}

/** Product link that opens exactly the variant whose price a card shows. */
export const productPath = (productId: string, variant?: ShopifyVariant) =>
  `/product/${productId}${variant ? `?variant=${variantNumericId(variant.id)}` : ''}`;
