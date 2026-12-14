import React from 'react';
import { Check, Loader2, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/context/CartContext';
import { formatMoney } from '@/lib/shopify-storefront';

/** Totals and discount codes exactly as Shopify calculates them; nothing is computed locally. */
export default function ShopifyCartSummary({ children }: { children?: React.ReactNode }) {
  const { cart, isBusy, applyDiscountCode, removeDiscountCodes } = useCart();
  const [code, setCode] = React.useState('');
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null);
  if (!cart) return null;

  const apply = async () => {
    const value = code.trim();
    if (!value) return;
    const result = await applyDiscountCode(value);
    if (!result) return;
    const entry = result.discountCodes.find(d => d.code.toLowerCase() === value.toLowerCase());
    setMessage(entry?.applicable
      ? { ok: true, text: `${entry.code} applied by Shopify.` }
      : { ok: false, text: `${value} does not apply to this cart.` });
    setCode('');
  };

  return (
    <div className="card-spiritual p-6 space-y-4">
      <h2 className="text-xl font-display font-semibold">Order Summary</h2>
      <div className="space-y-2">
        <label htmlFor="discount-code" className="text-sm font-medium flex items-center gap-1.5"><Tag className="w-4 h-4 text-primary" />Discount code</label>
        <div className="flex gap-2">
          <Input id="discount-code" aria-label="Discount code" value={code} onChange={e => setCode(e.target.value)} placeholder="Enter code" className="min-h-11" onKeyDown={e => e.key === 'Enter' && apply()} />
          <Button type="button" variant="outline" className="min-h-11" onClick={apply} disabled={isBusy || !code.trim()}>Apply</Button>
        </div>
        {message && <p role="status" className={`text-xs ${message.ok ? 'text-sage' : 'text-destructive'}`}>{message.text}</p>}
        {cart.discountCodes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {cart.discountCodes.map(d => (
              <span key={d.code} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${d.applicable ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground line-through'}`}>
                {d.applicable ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}{d.code}
              </span>
            ))}
            <button type="button" className="text-xs text-muted-foreground underline" onClick={() => { removeDiscountCodes(); setMessage(null); }}>Remove codes</button>
          </div>
        )}
      </div>
      <div className="space-y-2 text-sm border-t border-border pt-4">
        <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatMoney(cart.subtotal)}</span></div>
        {cart.discountTotal > 0 && <div className="flex justify-between text-sage"><span>Discounts</span><span>−{formatMoney(cart.discountTotal, cart.subtotal.currencyCode)}</span></div>}
        <div className="flex justify-between text-muted-foreground"><span>Shipping & taxes</span><span>Calculated at checkout</span></div>
        <div className="flex justify-between font-bold text-lg border-t border-border pt-3">
          <span>Estimated total</span>
          <span className="text-primary flex items-center gap-2">{isBusy && <Loader2 className="w-4 h-4 animate-spin" />}{formatMoney(cart.total)}</span>
        </div>
      </div>
      {children}
    </div>
  );
}
