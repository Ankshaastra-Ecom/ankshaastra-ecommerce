import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { useExpressCheckout } from '@/hooks/useExpressCheckout';
import { shiprocketPayload } from '@/lib/shiprocket-checkout';
import type { ShopifyCart } from '@/lib/shopify-storefront';

const mocks = vi.hoisted(() => ({ enabled: true, open: vi.fn(), cart: { id: 'gid://cart/1', totalQuantity: 1 } }));
vi.mock('@/lib/shiprocket-checkout', async original => ({
  ...(await original<typeof import('@/lib/shiprocket-checkout')>()),
  get SHIPROCKET_ENABLED() { return mocks.enabled; }, openShiprocket: mocks.open,
}));
vi.mock('@/context/CartContext', () => ({ useCart: () => ({ getCart: () => mocks.cart }) }));

function Harness() {
  const express = useExpressCheckout();
  return <><p>{useLocation().pathname}</p><button onClick={() => express.checkout()}>Buy Now</button></>;
}
const buy = () => {
  render(<MemoryRouter initialEntries={['/product/x']}><Harness /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
};
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); mocks.enabled = true; });

describe('Shiprocket checkout', () => {
  it('opens in place', () => {
    mocks.open.mockReturnValue(true); buy();
    expect(mocks.open).toHaveBeenCalledWith(mocks.cart);
    expect(screen.getByText('/product/x')).toBeInTheDocument();
  });
  it('falls back when the script is unavailable', async () => {
    mocks.open.mockReturnValue(false); buy();
    expect(await screen.findByText('/checkout')).toBeInTheDocument();
  });
  it('uses the checkout page when not configured', async () => {
    mocks.enabled = false; buy();
    expect(await screen.findByText('/checkout')).toBeInTheDocument();
    expect(mocks.open).not.toHaveBeenCalled();
  });
  it('sends numeric variant ids and only an applicable coupon', () => {
    const payload = shiprocketPayload({
      lines: [{ merchandiseId: 'gid://shopify/ProductVariant/123', quantity: 2 }],
      discountCodes: [{ code: 'BAD', applicable: false }, { code: 'OK', applicable: true }],
    } as ShopifyCart);
    expect(payload).toMatchObject({ type: 'cart', products: [{ variantId: '123', quantity: 2 }], couponCode: 'OK' });
  });
});
