import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { formatMoney } from '@/lib/shopify-storefront';
import { Badge } from '@/components/ui/badge';
import { useExpressCheckout } from '@/hooks/useExpressCheckout';
import { MAGIC_CHECKOUT_ENABLED } from '@/lib/magic-checkout';

const MiniCart: React.FC = () => {
  const { state, cart, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const express = useExpressCheckout();
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button aria-label="Open shopping bag" className="relative min-w-11 min-h-11 flex items-center justify-center hover:bg-muted rounded-full transition-colors">
          <ShoppingCart className="w-5 h-5" />
          {state.itemCount > 0 && (
            <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-[10px] bg-primary text-primary-foreground">
              {state.itemCount}
            </Badge>
          )}
        </button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Your Cart ({state.items.length} items)
          </SheetTitle>
        </SheetHeader>

        {state.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
            <ShoppingCart className="w-16 h-16 text-muted-foreground/30" />
            <p className="text-muted-foreground">Your cart is empty</p>
            <Button variant="outline" onClick={() => { setOpen(false); navigate('/shop'); }}>
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {state.items.map((item) => (
                <div key={item.lineId} className="flex gap-3 p-3 bg-muted/30 rounded-lg">
                  <Link to={`/product/${item.product.id}`} onClick={() => setOpen(false)} className="flex-shrink-0">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-16 h-16 object-cover rounded-md"
                      loading="lazy"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.product.id}`} onClick={() => setOpen(false)} className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                      {item.product.name}
                    </Link>
                    <p className="text-primary font-bold text-sm mt-1">{formatMoney(Number(item.product.price), item.product.currency)}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-border rounded-md">
                        <button onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1))} className="p-1.5 hover:bg-muted transition-colors">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-1.5 hover:bg-muted transition-colors">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button onClick={() => removeItem(item.product.id)} className="p-1.5 text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total</span>
                <span className="font-bold text-lg text-primary">{cart ? formatMoney(cart.total) : ''}</span>
              </div>
              <p className="text-xs text-muted-foreground">Free shipping across India · {MAGIC_CHECKOUT_ENABLED ? 'final total shown at payment' : 'taxes and final total on Shopify checkout'}</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => { setOpen(false); navigate('/cart'); }}>
                  View Cart
                </Button>
                <Button className="btn-gold" disabled={express.busy} onClick={() => { setOpen(false); void express.checkout(); }}>
                  Checkout
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default MiniCart;
