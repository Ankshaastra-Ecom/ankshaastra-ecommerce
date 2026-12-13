import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, MessageCircle } from 'lucide-react';
import { intentions } from '@/lib/shop-discovery';
import { Button } from '@/components/ui/button';

export default function ShoppingDiscovery() {
  const [purpose, setPurpose] = useState('');
  const [style, setStyle] = useState('');
  return <section aria-label="Find your spiritual essentials" className="py-6 md:py-8 border-y border-border bg-muted/30">
    <div className="container-custom mb-5 rounded-xl border border-primary/20 bg-card p-3 text-xs sm:text-sm text-center"><span className="font-semibold text-primary">First order?</span> Use WELCOME for 10% off (up to ₹500), after signing in. <span className="text-muted-foreground">Buy 2 bracelets: 20% off · Buy 3+: 25% off · Extra 2% prepaid.</span></div>
    <div className="container-custom grid lg:grid-cols-[1.4fr_1fr] gap-6">
      <div>
        <p className="text-xs font-semibold tracking-widest uppercase text-primary mb-2">Shop with intention</p>
        <h2 className="font-display text-2xl md:text-3xl mb-4">What would you like to invite in?</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{intentions.map(i => <Link key={i.id} to={`/shop?intention=${i.id}`} className="rounded-xl bg-card border border-border p-3 min-h-20 hover:border-primary transition-colors"><span className="block font-semibold text-sm">{i.label}</span><span className="text-xs text-muted-foreground">{i.description}</span><ArrowRight className="h-4 w-4 text-primary mt-2" /></Link>)}</div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Browse collections">{[{ id: 'rudraksha', label: 'Rudraksha' }, { id: 'crystals', label: 'Crystals & Bracelets' }, { id: 'yantra', label: 'Yantras' }, { id: 'mala', label: 'Malas' }, { id: 'vastu-paintings', label: 'Vastu Paintings' }].map(c => <Link key={c.id} to={`/shop/${c.id}`} className="min-h-11 inline-flex items-center rounded-full border border-border bg-card px-4 text-xs hover:border-primary">{c.label}</Link>)}</div>
      </div>
      <div className="rounded-2xl bg-card border border-primary/20 p-5">
        <h2 className="font-display text-2xl flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" />Help Me Choose</h2>
        <p className="text-xs text-muted-foreground mt-2 mb-4">Two quick choices to find a starting point for your ritual.</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-medium">Your intention<select aria-label="Your intention" value={purpose} onChange={e => setPurpose(e.target.value)} className="mt-1 w-full h-11 rounded-lg border border-input bg-background px-2"><option value="">Choose intention</option>{intentions.map(i => <option key={i.id} value={i.id}>{i.label}</option>)}</select></label>
          <label className="text-xs font-medium">Your ritual<select aria-label="Your ritual" value={style} onChange={e => setStyle(e.target.value)} className="mt-1 w-full h-11 rounded-lg border border-input bg-background px-2"><option value="">Choose style</option><option value="crystals">Wear a bracelet</option><option value="mala">Chant & meditate</option><option value="yantra">Create a sacred space</option><option value="rudraksha">Wear Rudraksha</option></select></label>
        </div>
        <Button asChild disabled={!purpose || !style} className="w-full mt-4 min-h-11"><Link aria-disabled={!purpose || !style} tabIndex={!purpose || !style ? -1 : 0} onClick={e => { if (!purpose || !style) e.preventDefault(); }} to={`/shop/${style}?intention=${purpose}`}>See My Matches<ArrowRight className="w-4 h-4" /></Link></Button>
        <div className="mt-3 flex flex-wrap gap-3 text-xs"><Link className="text-primary min-h-11 inline-flex items-center" to="/calculators/bracelet">Personalized bracelet guide</Link><a className="text-primary min-h-11 inline-flex items-center gap-1" href="https://wa.me/919667305577" target="_blank" rel="noopener noreferrer"><MessageCircle className="w-3 h-3" />Ask on WhatsApp</a></div>
      </div>
    </div>
  </section>;
}
