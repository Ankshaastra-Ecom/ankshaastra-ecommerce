import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, AlertTriangle } from 'lucide-react';
import CheckoutProgress from '@/components/checkout/CheckoutProgress';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import ShopifyCartSummary from '@/components/cart/ShopifyCartSummary';
import { useCart } from '@/context/CartContext';
import { formatMoney } from '@/lib/shopify-storefront';
import { useExpressCheckout } from '@/hooks/useExpressCheckout';
import { MAGIC_CHECKOUT_ENABLED } from '@/lib/magic-checkout';

const Cart: React.FC = () => {
  const { state, updateQuantity, removeItem, clearCart, isBusy, cart } = useCart();
  const navigate = useNavigate();
  const express = useExpressCheckout();
  const unavailable = state.items.some(i => !i.available);

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center py-16">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-muted-foreground" />
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-8">Explore our collection of authentic spiritual products.</p>
            <Button asChild size="lg" className="btn-gold"><Link to="/shop">Continue Shopping</Link></Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container-custom">
          <nav className="text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-primary">Home</Link><span className="mx-2">/</span><span className="text-foreground">Shopping Cart</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-8">Shopping Cart</h1>
          <CheckoutProgress currentStep="cart" />

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="card-spiritual overflow-hidden divide-y divide-border">
                {state.items.map(item => (
                  <div key={item.lineId} className="p-4 flex gap-4 items-center">
                    <Link to={`/product/${item.product.id}`} className="flex-shrink-0">
                      {item.product.image
                        ? <img src={item.product.image} alt={item.product.name} className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-lg bg-muted" />
                        : <div className="w-20 h-20 rounded-lg bg-muted" />}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${item.product.id}`} className="font-display font-semibold text-foreground hover:text-primary line-clamp-2">{item.product.name}</Link>
                      <p className="text-sm text-muted-foreground mt-1">{formatMoney(Number(item.product.price), item.product.currency)} each</p>
                      {!item.available && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />No longer available — please remove it</p>}
                      <div className="flex items-center justify-between mt-3 gap-3">
                        <div className="flex items-center border border-border rounded-lg">
                          <button aria-label={`Decrease ${item.product.name} quantity`} disabled={isBusy} onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-11 h-11 grid place-items-center hover:bg-muted"><Minus className="w-4 h-4" /></button>
                          <span className="w-10 text-center font-medium">{item.quantity}</span>
                          <button aria-label={`Increase ${item.product.name} quantity`} disabled={isBusy} onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="w-11 h-11 grid place-items-center hover:bg-muted"><Plus className="w-4 h-4" /></button>
                        </div>
                        <button aria-label={`Remove ${item.product.name}`} disabled={isBusy} onClick={() => removeItem(item.product.id)} className="w-11 h-11 grid place-items-center text-destructive hover:bg-destructive/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="hidden md:block text-right font-semibold min-w-24">
                      {cart && formatMoney(cart.lines.find(l => l.id === item.lineId)!.lineTotal)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-4">
                <Button variant="outline" asChild><Link to="/shop">Continue Shopping</Link></Button>
                <Button variant="ghost" className="text-destructive" onClick={clearCart}>Clear Cart</Button>
              </div>
            </div>
            <div>
              <ShopifyCartSummary>
                <Button size="lg" className="w-full btn-gold min-h-12" disabled={isBusy || unavailable || express.busy} onClick={() => express.checkout()}>
                  Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <p className="text-xs text-muted-foreground text-center">{MAGIC_CHECKOUT_ENABLED ? 'Free shipping across India. Add your address, coupon and payment in one secure step.' : 'Free shipping across India. Payment happens securely on Shopify.'}</p>
              </ShopifyCartSummary>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Cart;
