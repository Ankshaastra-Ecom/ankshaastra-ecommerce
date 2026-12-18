import React from 'react';
import { Check, Truck } from 'lucide-react';
import Header from '@/components/layout/Header';
import SEO from '@/components/SEO';
import { CUSTOM_ORDER_NOTE, DOMESTIC_DELIVERY } from '@/lib/delivery';

const OrderConfirmation: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-background">
    <SEO
      title="Thank You"
      description="Thank you for shopping with Ankshaastra. See your estimated delivery time."
      canonical="/order-confirmation"
    />
    <Header />
    <main className="flex flex-1 items-center justify-center px-5 py-12 sm:py-20">
      <section aria-labelledby="thank-you-heading" className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-primary/15 bg-card px-6 py-12 text-center shadow-xl shadow-primary/5 sm:px-12 sm:py-16">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary/30 via-primary to-primary/30" />
        <div aria-hidden="true" className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 ring-8 ring-primary/5">
          <Check className="h-10 w-10 text-primary" strokeWidth={2} />
        </div>
        <h1 id="thank-you-heading" className="font-display text-4xl font-bold text-foreground sm:text-5xl">Thank you!</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">Thank you for your order with Ankshaastra.</p>
        <div className="mt-9 rounded-2xl border border-primary/10 bg-primary/5 px-4 py-6">
          <Truck aria-hidden="true" className="mx-auto mb-3 h-6 w-6 text-primary" />
          <h2 className="text-sm font-medium text-muted-foreground">Estimated delivery in India</h2>
          <p className="mt-2 font-display text-2xl font-semibold text-primary">{DOMESTIC_DELIVERY}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{CUSTOM_ORDER_NOTE}</p>
        </div>
      </section>
    </main>
  </div>
);

export default OrderConfirmation;
