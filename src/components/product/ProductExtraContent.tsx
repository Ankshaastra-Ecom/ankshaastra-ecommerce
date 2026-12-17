import React from 'react';
import { benefitTagsOf, parseRichText, type ProductContent, type RichNode } from '@/lib/product-content';

export interface ExtraSection { id: string; title: string; content: React.ReactNode }

const SAFE_URL = /^(https?:|mailto:|tel:)/i;

/** Renders Shopify's rich-text JSON as React elements. Only known node types are drawn and links are limited to safe schemes. */
const RichNodes: React.FC<{ nodes: RichNode[] }> = ({ nodes }) => (
  <>
    {nodes.map((n, i) => {
      const kids = n.children ? <RichNodes nodes={n.children} /> : null;
      switch (n.type) {
        case 'paragraph': return <p key={i}>{kids}</p>;
        case 'heading': {
          const level = Math.min(Math.max(n.level ?? 3, 3), 6);
          return React.createElement(`h${level}`, { key: i }, kids);
        }
        case 'list': return n.listType === 'ordered' ? <ol key={i}>{kids}</ol> : <ul key={i}>{kids}</ul>;
        case 'list-item': return <li key={i}>{kids}</li>;
        case 'link': return n.url && SAFE_URL.test(n.url) ? <a key={i} href={n.url} rel="noopener noreferrer">{kids}</a> : <React.Fragment key={i}>{kids}</React.Fragment>;
        case 'text': {
          let t: React.ReactNode = n.value ?? '';
          if (n.bold) t = <strong>{t}</strong>;
          if (n.italic) t = <em>{t}</em>;
          return <React.Fragment key={i}>{t}</React.Fragment>;
        }
        default: return kids ? <React.Fragment key={i}>{kids}</React.Fragment> : null;
      }
    })}
  </>
);

export const RichText: React.FC<{ value: string }> = ({ value }) => {
  const root = parseRichText(value);
  return root ? <RichNodes nodes={root.children ?? []} /> : null;
};

export const BenefitTags: React.FC<{ content?: ProductContent }> = ({ content }) => {
  const tags = benefitTagsOf(content);
  if (!tags.length) return null;
  return (
    <ul aria-label="Key benefits" className="mb-6 flex flex-wrap gap-2">
      {tags.map(t => <li key={t} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{t}</li>)}
    </ul>
  );
};
