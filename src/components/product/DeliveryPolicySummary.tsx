import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck } from 'lucide-react';
import { CUSTOM_ORDER_NOTE, DOMESTIC_DELIVERY } from '@/lib/delivery';

export default function DeliveryPolicySummary() {
  return <section aria-label="Delivery and replacement policy" className="mt-4 rounded-xl border border-border bg-muted/30 p-4 text-xs space-y-2">
    <p className="font-semibold flex gap-2 items-center text-foreground"><Truck className="w-4 h-4 text-primary" />Free shipping across India · No minimum spend</p>
    <p className="text-muted-foreground">Dispatch within 4 business days. Delivery in India: {DOMESTIC_DELIVERY}. {CUSTOM_ORDER_NOTE}</p>
    <p className="text-muted-foreground flex items-start gap-2"><ShieldCheck className="w-4 h-4 shrink-0 text-primary" />For damage claims, keep an unboxing video. Refunds and replacements follow our policy.</p>
    <div className="flex gap-4"><Link className="text-primary underline min-h-11 inline-flex items-center" to="/shipping-policy">Shipping details</Link><Link className="text-primary underline min-h-11 inline-flex items-center" to="/refund-policy">Refund & replacement policy</Link></div>
  </section>;
}
