import type { PaintingFrameId, Product } from '@/data/products';

/** Stable size and finish IDs keep differently colored frames in separate cart lines. */
export function getPaintingCartProduct(product: Product, sizeIndex: number, frameId: PaintingFrameId): Product {
  const size = product.sizeOptions?.[sizeIndex];
  const frame = product.frameOptions?.find(option => option.id === frameId);
  if (!size || !frame) return product;
  return {
    ...product,
    id: `${product.id}--${size.label.replace(/[^0-9x]/g, '')}--${frameId}`,
    name: `${product.name} — ${size.label}, ${frame.name}`,
    price: size.prices[frameId],
    originalPrice: undefined,
  };
}