import type { PaintingFrameId, Product } from '@/data/products';
import { findVariant, normalizeFrame, normalizeSize, optionKind, type ShopifyProduct, type ShopifyVariant } from '@/lib/shopify-storefront';

/** The variant a Vastu painting opens on: its first size in Gallery Wrap. Cards and the product page both resolve it here. */
export const DEFAULT_PAINTING_SIZE_INDEX = 0;
export const DEFAULT_PAINTING_FRAME: PaintingFrameId = 'gallery-wrap';

export interface PaintingSelection {
  sizeIndex: number;
  frameId: PaintingFrameId;
  /** Undefined when Shopify has no variant for this size and frame. */
  variant?: ShopifyVariant;
  available: boolean;
}

/** Shopify variant IDs travel in links as their numeric tail. */
export const variantNumericId = (gid: string) => gid.split('/').pop()!.split('?')[0];

export function paintingVariantFor(product: Product, sp: ShopifyProduct | undefined, sizeIndex: number, frameId: PaintingFrameId) {
  const size = product.sizeOptions?.[sizeIndex];
  const frame = product.frameOptions?.find(f => f.id === frameId);
  return sp && size && frame ? findVariant(sp, { size: size.label, frame: frame.name }) : undefined;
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
 * 2. Otherwise the default (first size, Gallery Wrap) when it can be bought.
 * 3. Otherwise the first buyable variant, walking sizes smallest first and, within a size, Gallery Wrap then the other frames in catalog order.
 * 4. Otherwise the default, marked unavailable.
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

  const frameOrder = [DEFAULT_PAINTING_FRAME, ...frames.map(f => f.id).filter(id => id !== DEFAULT_PAINTING_FRAME)];
  for (let sizeIndex = 0; sizeIndex < sizes.length; sizeIndex++) {
    for (const frameId of frameOrder) {
      const variant = paintingVariantFor(product, sp, sizeIndex, frameId);
      if (variant?.availableForSale) return { sizeIndex, frameId, variant, available: true };
    }
  }
  return {
    sizeIndex: DEFAULT_PAINTING_SIZE_INDEX,
    frameId: DEFAULT_PAINTING_FRAME,
    variant: paintingVariantFor(product, sp, DEFAULT_PAINTING_SIZE_INDEX, DEFAULT_PAINTING_FRAME),
    available: false,
  };
}

/** "12×8 inches · Gallery Wrap": the frame is Shopify's own option value, the size is the same canvas in the order the selector shows it. */
export function paintingVariantCaption(product: Product, selection: PaintingSelection | undefined) {
  if (!selection?.variant) return '';
  const dims = product.sizeOptions?.[selection.sizeIndex]?.label.match(/\d+(\.\d+)?/g) ?? [];
  const frame = selection.variant.selectedOptions.find(o => optionKind(o.name) === 'frame')?.value.trim();
  return [dims.length ? `${dims.join('×')} inches` : '', frame].filter(Boolean).join(' · ');
}

/** Product link that opens exactly the variant whose price a card shows. */
export const productPath = (productId: string, variant?: ShopifyVariant) =>
  `/product/${productId}${variant ? `?variant=${variantNumericId(variant.id)}` : ''}`;
