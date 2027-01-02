// import { useCallback, useMemo } from 'react';
// import { categories as allCategories, products as allProducts, type Product } from '@/data/products';
// import { useShopifyCatalog } from '@/hooks/useShopifyCommerce';
// import { categoriesWithProducts, filterListedProducts } from '@/lib/listed-products';

// export type ListingStatus = 'loading' | 'error' | 'ready';

// const NONE: Product[] = [];

// /**
//  * The only source of products and categories for anything a shopper sees.
//  * loading: nothing is listed yet, so callers show a skeleton. error: the full local catalog, so a Shopify outage never empties the shop.
//  */
// export function useListedProducts() {
//   const { data: catalog, isError: lastTryFailed, errorUpdateCount, refetch } = useShopifyCatalog();
//   // Stays an error during later attempts: cards that mount after a failure refetch, and going back to
//   // loading would unmount them and repeat that forever.
//   const isError = !catalog && (lastTryFailed || errorUpdateCount > 0);
//   const status: ListingStatus = catalog ? 'ready' : isError ? 'error' : 'loading';
//   const products = useMemo(
//     () => catalog ? filterListedProducts(allProducts, catalog) : isError ? allProducts : NONE,
//     [catalog, isError],
//   );
//   const categories = useMemo(() => categoriesWithProducts(allCategories, products), [products]);
//   const isListed = useCallback((id: string) => products.some(product => product.id === id), [products]);
//   const retry = useCallback(() => { void refetch(); }, [refetch]);
//   return { products, categories, status, isLoading: status === 'loading', isListed, retry };
// }


import { useCallback, useMemo } from 'react';
import { categories as allCategories, products as allProducts, type Product } from '@/data/products';
import { useShopifyCatalog } from '@/hooks/useShopifyCommerce';
import { categoriesWithProducts, filterListedProducts } from '@/lib/listed-products';
import { shopifyOnlyPaintings } from '@/lib/shopify-paintings';

export type ListingStatus = 'loading' | 'error' | 'ready';

const NONE: Product[] = [];

/**
 * The only source of products and categories for anything a shopper sees.
 * loading: nothing is listed yet, so callers show a skeleton. error: the full local catalog, so a Shopify outage never empties the shop.
 */
export function useListedProducts() {
  const { data: catalog, isError: lastTryFailed, errorUpdateCount, refetch } = useShopifyCatalog();
  // Stays an error during later attempts: cards that mount after a failure refetch, and going back to
  // loading would unmount them and repeat that forever.
  const isError = !catalog && (lastTryFailed || errorUpdateCount > 0);
  const status: ListingStatus = catalog ? 'ready' : isError ? 'error' : 'loading';
  const products = useMemo(
    () => catalog ? [...filterListedProducts(allProducts, catalog), ...shopifyOnlyPaintings(allProducts, catalog)] : isError ? allProducts : NONE,
    [catalog, isError],
  );
  const categories = useMemo(() => categoriesWithProducts(allCategories, products), [products]);
  const isListed = useCallback((id: string) => products.some(product => product.id === id), [products]);
  const retry = useCallback(() => { void refetch(); }, [refetch]);
  return { products, categories, status, isLoading: status === 'loading', isListed, retry };
}
