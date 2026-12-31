import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import type { Product } from '@/data/products';
import { getRitualPairings } from '@/lib/shop-discovery';
import { applyShopifyCommerce, useShopifyCatalog } from '@/hooks/useShopifyCommerce';
import { useListedProducts } from '@/hooks/useListedProducts';
import WatermarkImage from './WatermarkImage';

export default function FrequentlyBoughtTogether({ currentProduct }: { currentProduct: Product }) {
  const { addItem } = useCart();
  const [selected, setSelected] = React.useState<string[]>([]);
  React.useEffect(() => setSelected([]), [currentProduct.id]);
  const { products } = useListedProducts();
  const { data: catalog } = useShopifyCatalog();
  const pairings = getRitualPairings(currentProduct, products).map(p => applyShopifyCommerce(p, catalog));
  const current = applyShopifyCommerce(currentProduct, catalog);
  // Sized artwork must be configured in its own selector, never inserted as a base item.
  const available = [...(!current.sizeOptions?.length && current.inStock ? [current] : []), ...pairings];
  const chosen = available.filter(p => p.inStock && selected.includes(p.id));
  const selectedTotal = chosen.reduce((sum, p) => sum + p.price, 0);
  if (!pairings.length) return null;
  return <section aria-label="Complete your ritual" className="rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
    <h3 className="font-display text-xl font-semibold">Complete Your Ritual</h3>
    <p className="text-xs text-muted-foreground mt-1 mb-4">Thoughtfully paired essentials. Choose the items you love.</p>
    <div className="space-y-2">{available.map(p => <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-2"><div className="w-14 h-14 shrink-0"><WatermarkImage src={p.image} alt={p.name} className="w-full h-full object-contain" /></div><Link to={`/product/${p.id}`} className="flex-1 min-w-0 text-xs font-medium hover:text-primary">{p.name}<span className="block text-primary mt-1">{p.inStock ? `₹${p.price.toLocaleString('en-IN')}` : 'Out of stock'}</span></Link><button disabled={!p.inStock} aria-label={`Select ${p.name}`} aria-pressed={selected.includes(p.id)} onClick={() => setSelected(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id])} className={`w-11 h-11 shrink-0 rounded-lg border grid place-items-center disabled:opacity-40 ${selected.includes(p.id) ? 'bg-primary text-primary-foreground border-primary' : 'border-border'}`}><Check className="w-4 h-4" /></button></div>)}</div>
    <div className="flex justify-between font-semibold text-sm mt-4"><span>Selected total ({chosen.length})</span><span className="text-primary">₹{selectedTotal.toLocaleString('en-IN')}</span></div>
    <Button className="w-full mt-3 min-h-11" disabled={!chosen.length} onClick={async () => { let added = 0; for (const p of chosen) if (await addItem(p)) added++; if (added) toast({ title: 'Selected items added', description: `${added} items added. Discounts are calculated by Shopify on your full cart.` }); }}><ShoppingCart className="w-4 h-4" />Add Selected ({chosen.length})</Button>
  </section>;
}
