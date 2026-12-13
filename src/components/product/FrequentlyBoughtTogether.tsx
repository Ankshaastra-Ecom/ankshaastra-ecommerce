import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { products, Product } from '@/data/products';
import { getRitualPairings } from '@/lib/shop-discovery';
import { getOrderSavings } from '@/lib/shopping-offers';
import WatermarkImage from './WatermarkImage';

export default function FrequentlyBoughtTogether({ currentProduct }: { currentProduct: Product }) {
  const { addItem } = useCart();
  const [selected, setSelected] = React.useState<string[]>([]);
  React.useEffect(() => setSelected([]), [currentProduct.id]);
  const pairings = getRitualPairings(currentProduct, products);
  // Sized artwork must be configured in its own selector, never inserted as a base item.
  const available = [...(!currentProduct.sizeOptions?.length && currentProduct.inStock ? [currentProduct] : []), ...pairings];
  const chosen = available.filter(p => selected.includes(p.id));
  const savings = getOrderSavings(chosen.map(product => ({ product, quantity: 1 })));
  if (!pairings.length) return null;
  return <section aria-label="Complete your ritual" className="rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
    <h3 className="font-display text-xl font-semibold">Complete Your Ritual</h3>
    <p className="text-xs text-muted-foreground mt-1 mb-4">Thoughtfully paired essentials. Choose the items you love.</p>
    <div className="space-y-2">{available.map(p => <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-2"><div className="w-14 h-14 shrink-0"><WatermarkImage src={p.image} alt={p.name} className="w-full h-full object-contain" /></div><Link to={`/product/${p.id}`} className="flex-1 min-w-0 text-xs font-medium hover:text-primary">{p.name}<span className="block text-primary mt-1">₹{p.price.toLocaleString('en-IN')}</span></Link><button aria-label={`Select ${p.name}`} aria-pressed={selected.includes(p.id)} onClick={() => setSelected(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id])} className={`w-11 h-11 shrink-0 rounded-lg border grid place-items-center ${selected.includes(p.id) ? 'bg-primary text-primary-foreground border-primary' : 'border-border'}`}><Check className="w-4 h-4" /></button></div>)}</div>
    <div className="flex justify-between font-semibold text-sm mt-4"><span>Selected total ({chosen.length})</span><span className="text-primary">₹{savings.total.toLocaleString('en-IN')}</span></div>
    {savings.discount > 0 && <p className="text-xs text-sage mt-1">{savings.label}: save ₹{savings.discount.toLocaleString('en-IN')}</p>}
    <Button className="w-full mt-3 min-h-11" disabled={!chosen.length} onClick={() => { chosen.forEach(p => addItem(p)); toast({ title: 'Selected items added', description: `${chosen.length} items added. Offers are calculated on your full cart.` }); }}><ShoppingCart className="w-4 h-4" />Add Selected ({chosen.length})</Button>
    <p className="text-[10px] text-muted-foreground mt-2">Buy 2 bracelets: save 20%. Buy 3 or more: save 25%. The larger of coupon or bracelet savings applies.</p>
  </section>;
}
