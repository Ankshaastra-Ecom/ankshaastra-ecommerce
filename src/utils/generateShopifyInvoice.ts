/** Invoice for orders placed through Shopify: every amount and tax line is Shopify's, nothing is recalculated. */
export interface ShopifyInvoiceOrder {
  order_name: string | null;
  shopify_created_at: string | null;
  currency: string;
  financial_status: string | null;
  payment_method: string;
  subtotal_price: number | string | null;
  total_discounts: number | string | null;
  total_shipping: number | string | null;
  total_tax: number | string | null;
  total_price: number | string | null;
  total_refunded?: number | string | null;
  taxes_included: boolean | null;
  tax_lines: { title: string; rate?: number; price: string }[];
  shipping_address: Record<string, string> | null;
  invoice_review_notes: string[];
  line_items: { title: string; variant_title?: string | null; quantity: number; price: number | string; total_discount: number | string }[];
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function invoiceTotals(o: ShopifyInvoiceOrder) {
  const n = (v: unknown) => Number(v ?? 0);
  const lines = o.line_items.reduce((s, li) => s + n(li.price) * li.quantity - n(li.total_discount), 0);
  return {
    lines: Math.round(lines * 100) / 100,
    tax: o.tax_lines.reduce((s, t) => s + n(t.price), 0),
    total: n(o.total_price),
    refunded: n(o.total_refunded),
    paid: o.financial_status === 'paid' || o.financial_status === 'partially_refunded' || o.financial_status === 'refunded',
  };
}

export function generateShopifyInvoiceHTML(o: ShopifyInvoiceOrder): string {
  const fmt = (v: unknown) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: o.currency }).format(Number(v ?? 0));
  const t = invoiceTotals(o);
  const statusLabel = t.paid ? 'PAID' : `UNPAID (${esc(o.financial_status ?? 'unknown')})`;
  const a = o.shipping_address ?? {};
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${esc(o.order_name)}</title>
<style>body{font-family:Arial,sans-serif;max-width:800px;margin:24px auto;color:#222}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left}.r{text-align:right}.warn{background:#fff4e5;padding:10px;border:1px solid #f0c36d;margin:12px 0}</style></head><body>
<h1>Invoice ${esc(o.order_name)}</h1>
<p>Date: ${esc(o.shopify_created_at ? new Date(o.shopify_created_at).toLocaleDateString('en-IN') : '')} · Payment: ${esc(o.payment_method)} · Status: <strong>${statusLabel}</strong></p>
${o.invoice_review_notes.length ? `<div class="warn"><strong>Needs review before issuing:</strong> ${o.invoice_review_notes.map(esc).join('; ')}</div>` : ''}
<p><strong>Ship to:</strong> ${esc([a.name, a.address1, a.address2, a.city, a.province, a.zip, a.country].filter(Boolean).join(', '))}</p>
<table><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Discount</th></tr></thead><tbody>
${o.line_items.map(li => `<tr><td>${esc(li.title)}${li.variant_title ? ` — ${esc(li.variant_title)}` : ''}</td><td class="r">${li.quantity}</td><td class="r">${fmt(li.price)}</td><td class="r">${fmt(li.total_discount)}</td></tr>`).join('')}
</tbody></table>
<table><tbody>
<tr><td>Subtotal</td><td class="r">${fmt(o.subtotal_price)}</td></tr>
<tr><td>Discounts</td><td class="r">−${fmt(o.total_discounts)}</td></tr>
<tr><td>Shipping</td><td class="r">${fmt(o.total_shipping)}</td></tr>
${o.tax_lines.map(tl => `<tr><td>${esc(tl.title)}${tl.rate != null ? ` (${(tl.rate * 100).toFixed(2)}%)` : ''}${o.taxes_included ? ' — included' : ''}</td><td class="r">${fmt(tl.price)}</td></tr>`).join('')}
<tr><td><strong>Total</strong></td><td class="r"><strong>${fmt(o.total_price)}</strong></td></tr>
${t.refunded > 0 ? `<tr><td>Refunded</td><td class="r">−${fmt(t.refunded)}</td></tr>` : ''}
</tbody></table></body></html>`;
}
