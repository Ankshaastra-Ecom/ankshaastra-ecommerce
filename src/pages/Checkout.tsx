// import React from 'react';
// import { Link } from 'react-router-dom';
// import { ExternalLink, Loader2, ShieldCheck, Truck } from 'lucide-react';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';
// import CheckoutProgress from '@/components/checkout/CheckoutProgress';
// import ShopifyCartSummary from '@/components/cart/ShopifyCartSummary';
// import { Button } from '@/components/ui/button';
// import { useCart } from '@/context/CartContext';
// import { useAuth, PHONE_EMAIL_DOMAIN } from '@/context/AuthContext';
// import { MAGIC_CHECKOUT_ENABLED } from '@/lib/magic-checkout';
// import { useMagicCheckout } from '@/hooks/useMagicCheckout';
// import { getConsent, withAdParams } from '@/lib/tracking';
// import { checkoutUrlFor, checkoutUrlWithConsent, formatMoney, toE164, type BuyerIdentity } from '@/lib/shopify-storefront';

// /** Buyer details from the site login. A phone-login placeholder address is never sent as an email. */
// export function buyerIdentityFromUser(user: { email?: string | null; phone?: string | null } | null): BuyerIdentity {
//   if (!user) return { countryCode: 'IN' };
//   const email = user.email && !user.email.endsWith(`@${PHONE_EMAIL_DOMAIN}`) ? user.email : undefined;
//   const phone = toE164(user.phone) ?? (user.email?.endsWith(`@${PHONE_EMAIL_DOMAIN}`) ? toE164(user.email.split('@')[0]) : undefined);
//   return { countryCode: 'IN', ...(email ? { email } : {}), ...(phone ? { phone } : {}) };
// }

// /**
//  * Orders are no longer written from the browser. Shopify's hosted checkout collects the address,
//  * payment (online or COD, as configured in Shopify) and creates the order; Shopify webhooks sync it back.
//  */
// const Checkout: React.FC = () => {
//   const { state, cart, isBusy, setBuyerIdentity, refresh } = useCart();
//   const { user } = useAuth();
//   const [redirecting, setRedirecting] = React.useState(false);
//   const magic = useMagicCheckout();
//   const unavailable = state.items.some(i => !i.available);

//   const goToCheckout = async () => {
//     if (!cart) return;
//     setRedirecting(true);
//     await setBuyerIdentity(buyerIdentityFromUser(user));
//     await refresh();
//     const url = withAdParams(checkoutUrlFor(await checkoutUrlWithConsent(cart, getConsent())));
//     const win = window.open(url, '_blank');
//     if (!win) window.location.assign(url);
//     setRedirecting(false);
//   };

//   const startMagic = async () => {
//     if (!cart) return;
//     const identity = buyerIdentityFromUser(user);
//     await setBuyerIdentity(identity);
//     await refresh();
//     const result = await magic.start(cart, { email: identity.email, contact: identity.phone });
//     // If Magic fails (nothing charged), send the customer to standard Shopify checkout.
//     if (result?.status === 'start_failed' && result.code !== 'unavailable') await goToCheckout();
//   };
//   const uncertain = magic.outcome?.status === 'completion_uncertain' || (MAGIC_CHECKOUT_ENABLED && magic.pending());

//   return (
//     <div className="min-h-screen flex flex-col">
//       <Header />
//       <main className="flex-1 py-8 md:py-12">
//         <div className="container-custom">
//           <h1 className="text-3xl md:text-4xl font-display font-bold mb-8">Checkout</h1>
//           <CheckoutProgress currentStep="shipping" />
//           {!cart || state.items.length === 0 ? (
//             <div className="text-center py-12">
//               <p className="text-muted-foreground mb-6">Your cart is empty.</p>
//               <Button asChild className="btn-gold"><Link to="/shop">Continue Shopping</Link></Button>
//             </div>
//           ) : (
//             <div className="grid lg:grid-cols-3 gap-8">
//               <div className="lg:col-span-2 space-y-4">
//                 <div className="card-spiritual p-6">
//                   <h2 className="text-xl font-display font-semibold mb-4">Your items</h2>
//                   <ul className="divide-y divide-border">
//                     {state.items.map(item => (
//                       <li key={item.lineId} className="py-3 flex justify-between gap-4 text-sm">
//                         <span>{item.product.name} × {item.quantity}{!item.available && <span className="block text-destructive text-xs">Unavailable — remove it in your cart</span>}</span>
//                         <span className="font-medium">{formatMoney(cart.lines.find(l => l.id === item.lineId)!.lineTotal)}</span>
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//                 <div className="card-spiritual p-6 space-y-3 text-sm">
//                   <p className="flex gap-2"><ShieldCheck className="w-5 h-5 text-primary shrink-0" />You'll enter your address and pay on Shopify's secure checkout. Available payment options, including Cash on Delivery where offered, are shown there.</p>
//                   <p className="flex gap-2"><Truck className="w-5 h-5 text-primary shrink-0" />Free shipping across India. Delivery usually takes 7–15 days after dispatch.</p>
//                   {user ? <p className="text-muted-foreground">Signed in — your contact details will be filled in on checkout.</p>
//                     : <p className="text-muted-foreground">Checking out as a guest is fine. <Link to="/auth" className="text-primary underline">Sign in</Link> to prefill your details.</p>}
//                   <p className="text-muted-foreground">See our <Link to="/policies/shipping-policy" className="underline">shipping</Link> and <Link to="/policies/refund-policy" className="underline">refund</Link> policies.</p>
//                 </div>
//               </div>
//               <ShopifyCartSummary>
//                 {MAGIC_CHECKOUT_ENABLED ? (
//                   <div className="space-y-3">
//                     {uncertain ? (
//                       <>
//                         <p className="text-sm text-destructive" role="alert">{magic.outcome && 'message' in magic.outcome ? magic.outcome.message : 'A payment is awaiting confirmation. Please do not pay again.'}</p>
//                         <Button size="lg" className="w-full btn-gold min-h-12" disabled={magic.busy} onClick={magic.retry}>
//                           {magic.busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Retry order confirmation'}
//                         </Button>
//                       </>
//                     ) : (
//                       <>
//                         <Button size="lg" className="w-full btn-gold min-h-12" disabled={isBusy || magic.busy || unavailable} onClick={startMagic}>
//                           {magic.busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ShieldCheck className="w-4 h-4 mr-2" />Pay securely</>}
//                         </Button>
//                         {magic.outcome?.status === 'start_failed' && (
//                           <>
//                             <p className="text-sm text-destructive" role="alert">{magic.outcome.message}</p>
//                             <Button variant="outline" className="w-full min-h-11" disabled={redirecting} onClick={goToCheckout}>Use standard checkout instead</Button>
//                           </>
//                         )}
//                       </>
//                     )}
//                   </div>
//                 ) : (
//                   <Button size="lg" className="w-full btn-gold min-h-12" disabled={isBusy || redirecting || unavailable} onClick={goToCheckout}>
//                     {redirecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ExternalLink className="w-4 h-4 mr-2" />Continue to secure checkout</>}
//                   </Button>
//                 )}
//               </ShopifyCartSummary>
//             </div>
//           )}
//         </div>
//       </main>
//       <Footer />
//     </div>
//   );
// };

// export default Checkout;


import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, ShieldCheck, Truck } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CheckoutProgress from '@/components/checkout/CheckoutProgress';
import ShopifyCartSummary from '@/components/cart/ShopifyCartSummary';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useAuth, PHONE_EMAIL_DOMAIN } from '@/context/AuthContext';
import { MAGIC_CHECKOUT_ENABLED } from '@/lib/magic-checkout';
import { useMagicCheckout } from '@/hooks/useMagicCheckout';
import { getConsent, withAdParams } from '@/lib/tracking';
import { checkoutUrlFor, checkoutUrlWithConsent, formatMoney, toE164, type BuyerIdentity } from '@/lib/shopify-storefront';

/** Buyer details from the site login. A phone-login placeholder address is never sent as an email. */
export function buyerIdentityFromUser(user: { email?: string | null; phone?: string | null } | null): BuyerIdentity {
  if (!user) return { countryCode: 'IN' };
  const email = user.email && !user.email.endsWith(`@${PHONE_EMAIL_DOMAIN}`) ? user.email : undefined;
  const phone = toE164(user.phone) ?? (user.email?.endsWith(`@${PHONE_EMAIL_DOMAIN}`) ? toE164(user.email.split('@')[0]) : undefined);
  return { countryCode: 'IN', ...(email ? { email } : {}), ...(phone ? { phone } : {}) };
}

/**
 * Orders are no longer written from the browser. Shopify's hosted checkout collects the address,
 * payment (online or COD, as configured in Shopify) and creates the order; Shopify webhooks sync it back.
 */
const Checkout: React.FC = () => {
  const { state, cart, isBusy, setBuyerIdentity, refresh } = useCart();
  const { user } = useAuth();
  const [redirecting, setRedirecting] = React.useState(false);
  const magic = useMagicCheckout();
  const unavailable = state.items.some(i => !i.available);

  const goToCheckout = async () => {
    if (!cart) return;
    setRedirecting(true);
    await setBuyerIdentity(buyerIdentityFromUser(user));
    await refresh();
    const url = withAdParams(checkoutUrlFor(await checkoutUrlWithConsent(cart, getConsent())));
    const win = window.open(url, '_blank');
    if (!win) window.location.assign(url);
    setRedirecting(false);
  };

  const startMagic = async () => {
    if (!cart) return;
    const identity = buyerIdentityFromUser(user);
    await setBuyerIdentity(identity);
    await refresh();
    const result = await magic.start(cart, { email: identity.email, contact: identity.phone });
    // If Magic fails (nothing charged), send the customer to standard Shopify checkout.
    if (result?.status === 'start_failed' && result.code !== 'unavailable') await goToCheckout();
  };
  const confirmed = magic.outcome?.status === 'confirmed_no_link';
  const uncertain = magic.outcome?.status === 'completion_uncertain' || (MAGIC_CHECKOUT_ENABLED && magic.pending());

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-8">Checkout</h1>
          <CheckoutProgress currentStep="shipping" />
          {!cart || state.items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-6">Your cart is empty.</p>
              <Button asChild className="btn-gold"><Link to="/shop">Continue Shopping</Link></Button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="card-spiritual p-6">
                  <h2 className="text-xl font-display font-semibold mb-4">Your items</h2>
                  <ul className="divide-y divide-border">
                    {state.items.map(item => (
                      <li key={item.lineId} className="py-3 flex justify-between gap-4 text-sm">
                        <span>{item.product.name} × {item.quantity}{!item.available && <span className="block text-destructive text-xs">Unavailable — remove it in your cart</span>}</span>
                        <span className="font-medium">{formatMoney(cart.lines.find(l => l.id === item.lineId)!.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card-spiritual p-6 space-y-3 text-sm">
                  <p className="flex gap-2"><ShieldCheck className="w-5 h-5 text-primary shrink-0" />You'll enter your address and pay on Shopify's secure checkout. Available payment options, including Cash on Delivery where offered, are shown there.</p>
                  <p className="flex gap-2"><Truck className="w-5 h-5 text-primary shrink-0" />Free shipping across India. Delivery usually takes 7–15 days after dispatch.</p>
                  {user ? <p className="text-muted-foreground">Signed in — your contact details will be filled in on checkout.</p>
                    : <p className="text-muted-foreground">Checking out as a guest is fine. <Link to="/auth" className="text-primary underline">Sign in</Link> to prefill your details.</p>}
                  <p className="text-muted-foreground">See our <Link to="/policies/shipping-policy" className="underline">shipping</Link> and <Link to="/policies/refund-policy" className="underline">refund</Link> policies.</p>
                </div>
              </div>
              <ShopifyCartSummary>
                {MAGIC_CHECKOUT_ENABLED ? (
                  <div className="space-y-3">
                    {confirmed ? (
                      <p className="text-sm text-foreground" role="status">{magic.outcome && 'message' in magic.outcome ? magic.outcome.message : ''}</p>
                    ) : uncertain ? (
                      <>
                        <p className="text-sm text-destructive" role="alert">{magic.outcome && 'message' in magic.outcome ? magic.outcome.message : 'A payment is awaiting confirmation. Please do not pay again.'}</p>
                        <Button size="lg" className="w-full btn-gold min-h-12" disabled={magic.busy} onClick={magic.retry}>
                          {magic.busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Retry order confirmation'}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="lg" className="w-full btn-gold min-h-12" disabled={isBusy || magic.busy || unavailable} onClick={startMagic}>
                          {magic.busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ShieldCheck className="w-4 h-4 mr-2" />Pay securely</>}
                        </Button>
                        {magic.outcome?.status === 'start_failed' && (
                          <>
                            <p className="text-sm text-destructive" role="alert">{magic.outcome.message}</p>
                            <Button variant="outline" className="w-full min-h-11" disabled={redirecting} onClick={goToCheckout}>Use standard checkout instead</Button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <Button size="lg" className="w-full btn-gold min-h-12" disabled={isBusy || redirecting || unavailable} onClick={goToCheckout}>
                    {redirecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ExternalLink className="w-4 h-4 mr-2" />Continue to secure checkout</>}
                  </Button>
                )}
              </ShopifyCartSummary>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
