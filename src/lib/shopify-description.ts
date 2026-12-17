// import DOMPurify from 'dompurify';

// /**
//  * Sanitises Shopify `descriptionHtml` with DOMPurify, the same approach as the policy pages.
//  * Inline styles are dropped so pasted admin formatting cannot fight the site's own styling;
//  * paragraphs, headings, lists, emphasis and links are preserved.
//  */
// export function sanitizeShopifyDescription(html: string): string {
//   return DOMPurify.sanitize(html ?? '', { FORBID_ATTR: ['style'] });
// }

// /**
//  * Splits a sanitised Shopify description at its first heading: the text before it is the
//  * intro (shown beside the price) and the headed sections follow as a full-width block below
//  * the purchase controls, so a long description never pushes size/frame selection off screen.
//  * A description without headings, or one that opens with a heading, is all intro/all details.
//  */
// export function splitShopifyDescription(html: string): { intro: string; details: string } {
//   const clean = sanitizeShopifyDescription(html);
//   const root = new DOMParser().parseFromString(`<div>${clean}</div>`, 'text/html').body.firstElementChild;
//   const heading = root && Array.from(root.children).find(el => /^H[1-6]$/.test(el.tagName));
//   if (!root || !heading) return { intro: clean, details: '' };
//   const html_ = (n: ChildNode) => (n.nodeType === 1 ? (n as Element).outerHTML : n.textContent ?? '');
//   let intro = '';
//   let details = '';
//   let after = false;
//   root.childNodes.forEach(n => { if (n === heading) after = true; if (after) details += html_(n); else intro += html_(n); });
//   return { intro: intro.trim(), details };
// }

// /**
//  * Breaks the headed part of a Shopify description into one section per heading, so the
//  * product page can show each as a collapsible row. Content always stays Shopify's own.
//  */
// export function shopifyDescriptionSections(html: string): { title: string; html: string }[] {
//   const { details } = splitShopifyDescription(html);
//   if (!details) return [];
//   const root = new DOMParser().parseFromString(`<div>${details}</div>`, 'text/html').body.firstElementChild;
//   const sections: { title: string; html: string }[] = [];
//   root?.childNodes.forEach(n => {
//     if (n.nodeType === 1 && /^H[1-6]$/.test((n as Element).tagName)) {
//       sections.push({ title: (n.textContent ?? '').trim(), html: '' });
//     } else if (sections.length) {
//       sections[sections.length - 1].html += n.nodeType === 1 ? (n as Element).outerHTML : n.textContent ?? '';
//     }
//   });
//   return sections.filter(s => s.title);
// }


import DOMPurify from 'dompurify';

/**
 * Sanitises Shopify `descriptionHtml` with DOMPurify, the same approach as the policy pages.
 * Inline styles and class names are dropped so pasted admin formatting cannot fight the site's own styling;
 * paragraphs, headings, lists, emphasis and links are preserved.
 */
export function sanitizeShopifyDescription(html: string): string {
  return DOMPurify.sanitize(html ?? '', { FORBID_ATTR: ['style', 'class'] });
}

/**
 * Splits a sanitised Shopify description at its first heading: the text before it is the
 * intro (shown beside the price) and the headed sections follow as a full-width block below
 * the purchase controls, so a long description never pushes size/frame selection off screen.
 * A description without headings, or one that opens with a heading, is all intro/all details.
 */
export function splitShopifyDescription(html: string): { intro: string; details: string } {
  const clean = sanitizeShopifyDescription(html);
  const root = new DOMParser().parseFromString(`<div>${clean}</div>`, 'text/html').body.firstElementChild;
  const heading = root && Array.from(root.children).find(el => /^H[1-6]$/.test(el.tagName));
  if (!root || !heading) return { intro: clean, details: '' };
  const html_ = (n: ChildNode) => (n.nodeType === 1 ? (n as Element).outerHTML : n.textContent ?? '');
  let intro = '';
  let details = '';
  let after = false;
  root.childNodes.forEach(n => { if (n === heading) after = true; if (after) details += html_(n); else intro += html_(n); });
  return { intro: intro.trim(), details };
}

/**
 * Breaks the headed part of a Shopify description into one section per heading, so the
 * product page can show each as a collapsible row. Content always stays Shopify's own.
 */
export function shopifyDescriptionSections(html: string): { title: string; html: string }[] {
  const { details } = splitShopifyDescription(html);
  if (!details) return [];
  const root = new DOMParser().parseFromString(`<div>${details}</div>`, 'text/html').body.firstElementChild;
  const sections: { title: string; html: string }[] = [];
  root?.childNodes.forEach(n => {
    if (n.nodeType === 1 && /^H[1-6]$/.test((n as Element).tagName)) {
      sections.push({ title: (n.textContent ?? '').trim(), html: '' });
    } else if (sections.length) {
      sections[sections.length - 1].html += n.nodeType === 1 ? (n as Element).outerHTML : n.textContent ?? '';
    }
  });
  return sections.filter(s => s.title);
}
