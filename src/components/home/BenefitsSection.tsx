import React from 'react';
import { Palette, Layers, ShieldCheck, Award } from 'lucide-react';

const benefits = [
  {
    icon: Palette,
    title: 'Museum Grade 12 Color Giclee Print',
  },
  {
    icon: Layers,
    title: '380 GSM Premium Canvas',
  },
  {
    icon: ShieldCheck,
    title: '100+ Years Life',
  },
  {
    icon: Award,
    title: '10 Years of Heritage',
  },
];

const BenefitsSection: React.FC = () => {
  return (
    <section aria-label="Painting quality assurances" className="py-6 md:py-10 relative overflow-hidden bg-secondary">
      <div className="absolute inset-0 pattern-mandala opacity-5" />
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 20% 50%, hsl(var(--gold) / 0.12) 0%, transparent 50%), radial-gradient(ellipse at 80% 50%, hsl(var(--gold) / 0.08) 0%, transparent 50%)'
      }} />
      <div className="container-custom relative z-10">
        <ul className="grid grid-cols-4 gap-1 md:gap-6">
          {benefits.map((benefit, index) => (
            <li
              key={index}
              className="text-center min-w-0 px-1 md:px-4"
            >
              <div className="w-9 h-9 md:w-12 md:h-12 mx-auto mb-2 rounded-full bg-gold/10 border border-gold/40 flex items-center justify-center">
                <benefit.icon className="w-4 h-4 md:w-6 md:h-6 text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-display font-semibold text-foreground text-[10px] sm:text-xs md:text-base leading-snug">
                {benefit.title}
              </h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default BenefitsSection;
