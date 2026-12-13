import React from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  updated?: string;
  icon?: LucideIcon;
}

/** Shared header band for About, Contact and policy pages so they feel like one site. */
const PageHero: React.FC<PageHeroProps> = ({ title, subtitle, updated, icon: Icon }) => (
  <section className="page-hero">
    <div className="container-custom max-w-4xl py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="text-xs md:text-sm text-primary-foreground/70 mb-4">
        <Link to="/" className="hover:text-primary-foreground">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-primary-foreground">{title}</span>
      </nav>
      <div className="flex items-center gap-3">
        {Icon && <span className="grid place-items-center w-11 h-11 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 shrink-0"><Icon className="w-5 h-5" /></span>}
        <h1 className="text-3xl md:text-5xl font-display font-bold leading-tight">{title}</h1>
      </div>
      {subtitle && <p className="text-sm md:text-base text-primary-foreground/80 mt-3 max-w-2xl">{subtitle}</p>}
      {updated && <p className="text-xs text-primary-foreground/60 mt-2">Last updated: {updated}</p>}
    </div>
  </section>
);

export default PageHero;
