import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useMagicCheckout } from '@/hooks/useMagicCheckout';
import { toast } from '@/hooks/use-toast';
import { buyerIdentityFromUser } from '@/lib/buyer-identity';
import { MAGIC_CHECKOUT_ENABLED } from '@/lib/magic-checkout';

/**
 * One-step checkout for Buy Now and the cart's checkout buttons: with Magic Checkout on, the payment window
 * (address, coupons, delivery, payment) opens right where the customer is. The /checkout page is only the
 * fallback: Magic off, a payment still awaiting confirmation, or the window failing to open.
 */
export function useExpressCheckout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getCart, setBuyerIdentity } = useCart();
  const magic = useMagicCheckout();

  const checkout = useCallback(async () => {
    if (!MAGIC_CHECKOUT_ENABLED || magic.pending()) { navigate('/checkout'); return; }
    const identity = buyerIdentityFromUser(user);
    await setBuyerIdentity(identity);
    const cart = getCart();
    if (!cart || cart.totalQuantity === 0) { navigate('/cart'); return; }
    const result = await magic.start(cart, { email: identity.email, contact: identity.phone });
    if (result?.status === 'completion_uncertain') navigate('/checkout');
    else if (result?.status === 'start_failed') {
      toast({ title: 'Checkout could not open', description: result.message, variant: 'destructive' });
      navigate(result.code === 'unavailable' ? '/cart' : '/checkout');
    }
  }, [getCart, magic, navigate, setBuyerIdentity, user]);

  return { checkout, busy: magic.busy };
}
