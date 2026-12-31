import { useState, useEffect, useMemo } from 'react';
import type { Product } from '@/data/products';
import { useListedProducts } from '@/hooks/useListedProducts';

const STORAGE_KEY = 'ankshaastra_recently_viewed';
const MAX_ITEMS = 8;

export const useRecentlyViewed = (currentProductId?: string) => {
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const { products } = useListedProducts();

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const ids: string[] = stored ? JSON.parse(stored) : [];

    // Add current product to the front
    if (currentProductId) {
      const filtered = ids.filter(id => id !== currentProductId);
      filtered.unshift(currentProductId);
      const trimmed = filtered.slice(0, MAX_ITEMS + 1); // +1 because we exclude current
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    }

    // The current product is not repeated
    const allIds: string[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    setRecentIds(allIds.filter(id => id !== currentProductId));
  }, [currentProductId]);

  return useMemo(() => recentIds
    .map(id => products.find(p => p.id === id))
    .filter((p): p is Product => !!p)
    .slice(0, MAX_ITEMS), [recentIds, products]);
};
