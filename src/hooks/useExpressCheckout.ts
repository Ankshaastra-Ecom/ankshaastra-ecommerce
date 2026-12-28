import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { openShiprocket, SHIPROCKET_ENABLED } from '@/lib/shiprocket-checkout';

/** Buy Now and cart checkout buttons: open Shiprocket in place; /checkout is the fallback. */
export function useExpressCheckout() {
  const navigate = useNavigate();
  const { getCart } = useCart();

  const checkout = useCallback(async () => {
    if (!SHIPROCKET_ENABLED) { navigate('/checkout'); return; }
    const cart = getCart();
    if (!cart || cart.totalQuantity === 0) { navigate('/cart'); return; }
    if (!openShiprocket(cart)) navigate('/checkout');
  }, [getCart, navigate]);

  return { checkout, busy: false };
}
