import { describe, expect, it } from 'vitest';
import { createHmac } from 'node:crypto';
import { invoiceEmailDecision, invoiceReviewNotes, mapPaymentMethod, shouldApplyUpdate, verifyShopifyHmac } from '../../supabase/functions/_shared/shopify-orders';
import { generateShopifyInvoiceHTML, invoiceTotals } from '@/utils/generateShopifyInvoice';

const secret = 'test-secret';
const body = '{"id":1,"total_price":"100.50"}';
const sign = (b: string, s = secret) => createHmac('sha256', s).update(b, 'utf8').digest('base64');

describe('webhook signature', () => {
  it('accepts a correct signature over the raw body', async () => expect(await verifyShopifyHmac(body, sign(body), secret)).toBe(true));
  it('rejects a wrong secret', async () => expect(await verifyShopifyHmac(body, sign(body, 'other'), secret)).toBe(false));
  it('rejects a modified body', async () => expect(await verifyShopifyHmac(body.replace('100.50', '1.00'), sign(body), secret)).toBe(false));
  it('rejects missing or garbage headers', async () => {
    expect(await verifyShopifyHmac(body, null, secret)).toBe(false);
    expect(await verifyShopifyHmac(body, '%%%not-base64', secret)).toBe(false);
  });
});

describe('payment method is separate from payment status', () => {
  it('maps COD and Razorpay gateways', () => {
    expect(mapPaymentMethod(['Cash on Delivery (COD)'])).toBe('cod');
    expect(mapPaymentMethod(['Razorpay Secure (UPI, Cards, Wallets, NetBanking)'])).toBe('razorpay');
  });
  it('does not assume manual means COD, and keeps unknown explicit', () => {
    expect(mapPaymentMethod(['manual'])).toBe('manual');
    expect(mapPaymentMethod([])).toBe('unknown');
    expect(mapPaymentMethod(undefined)).toBe('unknown');
    expect(mapPaymentMethod(['bogus'])).toBe('other');
  });
});

describe('out-of-order events', () => {
  it('applies newer and equal updates, skips older ones', () => {
    expect(shouldApplyUpdate('2026-12-14T10:00:00Z', null)).toBe(true);
    expect(shouldApplyUpdate('2026-12-14T10:05:00Z', '2026-12-14T10:00:00Z')).toBe(true);
    expect(shouldApplyUpdate('2026-12-14T10:00:00Z', '2026-12-14T10:00:00Z')).toBe(true);
    expect(shouldApplyUpdate('2026-12-14T09:59:00Z', '2026-12-14T10:00:00Z')).toBe(false);
  });
});

describe('invoice emails', () => {
  const on = { enabled: true, sendForCodBeforePayment: false };
  it('sends nothing until the policy is confirmed', () => expect(invoiceEmailDecision({ financial_status: 'paid' }, false, { enabled: false, sendForCodBeforePayment: false }).send).toBe(false));
  it('never sends twice', () => expect(invoiceEmailDecision({ financial_status: 'paid' }, true, on).send).toBe(false));
  it('does not send for unpaid COD unless allowed', () => {
    expect(invoiceEmailDecision({ financial_status: 'pending', payment_method: 'cod' }, false, on).send).toBe(false);
    expect(invoiceEmailDecision({ financial_status: 'pending', payment_method: 'cod' }, false, { ...on, sendForCodBeforePayment: true }).send).toBe(true);
    expect(invoiceEmailDecision({ financial_status: 'paid', payment_method: 'cod' }, false, on).send).toBe(true);
  });
  it('does not send for cancelled orders', () => expect(invoiceEmailDecision({ financial_status: 'paid', cancelled_at: '2026-12-14' }, false, on).send).toBe(false));
});

describe('Shopify invoice', () => {
  const order = {
    order_name: '#1001', shopify_created_at: '2026-12-14T10:00:00Z', currency: 'INR', financial_status: 'pending', payment_method: 'cod',
    subtotal_price: '2000.00', total_discounts: '100.00', total_shipping: '0.00', total_tax: '90.48', total_price: '1900.00', total_refunded: 0,
    taxes_included: true, tax_lines: [{ title: 'IGST', rate: 0.05, price: '90.48' }], shipping_address: { city: 'Noida' },
    invoice_review_notes: ['Seller GSTIN is not configured'],
    line_items: [{ title: 'Pyrite Bracelet', quantity: 2, price: '1000.00', total_discount: '100.00' }],
  };
  it('uses Shopify totals and tax lines exactly', () => {
    const t = invoiceTotals(order);
    expect(t.lines).toBe(1900);
    expect(t.tax).toBeCloseTo(90.48);
    expect(t.total).toBe(1900);
    const html = generateShopifyInvoiceHTML(order);
    expect(html).toContain('IGST');
    expect(html).not.toContain('CGST');
  });
  it('labels unpaid orders unpaid and flags missing details', () => {
    const html = generateShopifyInvoiceHTML(order);
    expect(html).toContain('UNPAID');
    expect(html).toContain('Needs review');
    expect(invoiceReviewNotes({ line_items: [{}], tax_lines: [] }, null)).toEqual(expect.arrayContaining(['Seller GSTIN is not configured', 'HSN/SAC codes missing on line items', 'No tax lines recorded by Shopify']));
  });
});
