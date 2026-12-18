import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/integrations/supabase/client';
import type { ShopifyCart } from '@/lib/shopify-storefront';
import { hasPendingCompletion, loadMagicScript, openMagicCheckout, retryCompletion, type MagicBuyer, type MagicDeps, type MagicOutcome } from '@/lib/magic-checkout';

const liveDeps = (): MagicDeps => ({
  invoke: async (fn, body) => {
    const { data, error } = await supabase.functions.invoke(fn, { body: body as Record<string, unknown> });
    // Failed function calls put the JSON error body in error.context; surface its code when present.
    let parsed = data;
    if (error && (error as any).context?.json) { try { parsed = await (error as any).context.json(); } catch { /* keep data */ } }
    return { data: error ? parsed : data, error };
  },
  loadScript: loadMagicScript,
  getRazorpay: () => (window as any).Razorpay,
  storage: window.sessionStorage,
  now: () => Date.now(),
});

/** Single-flight: repeated clicks while a checkout is starting/open/confirming are ignored. */
export function useMagicCheckout() {
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<MagicOutcome | null>(null);

  const run = useCallback(async (fn: () => Promise<MagicOutcome>): Promise<MagicOutcome | undefined> => {
    if (inFlight.current) return undefined;
    inFlight.current = true; setBusy(true); setOutcome(null);
    try {
      const result = await fn();
      setOutcome(result);
      if (result.status === 'confirmed_no_link') {
        clearCart();
        navigate(`/order-confirmation/${encodeURIComponent(result.orderName.replace(/^#/, ''))}`, { replace: true });
      }
      if (result.status === 'redirect') window.location.assign(result.url);
      return result;
    } catch {
      const failed: MagicOutcome = { status: 'start_failed', message: 'Something went wrong. Your cart is safe.' };
      setOutcome(failed);
      return failed;
    } finally { inFlight.current = false; setBusy(false); }
  }, [clearCart, navigate]);

  const start = useCallback((cart: ShopifyCart, buyer: MagicBuyer) => run(() => openMagicCheckout(cart, buyer, liveDeps())), [run]);
  const retry = useCallback(() => run(() => retryCompletion(liveDeps())), [run]);
  return { start, retry, busy, outcome, pending: () => hasPendingCompletion(window.sessionStorage) };
}
