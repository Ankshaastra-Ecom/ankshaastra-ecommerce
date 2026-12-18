import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { useExpressCheckout } from '@/hooks/useExpressCheckout';

const mocks = vi.hoisted(() => ({ enabled: true, pending: false, start: vi.fn(), cart: { id: 'gid://cart/1', totalQuantity: 1 } as unknown }));
vi.mock('@/lib/magic-checkout', () => ({ get MAGIC_CHECKOUT_ENABLED() { return mocks.enabled; } }));
vi.mock('@/hooks/useMagicCheckout', () => ({ useMagicCheckout: () => ({ start: mocks.start, busy: false, pending: () => mocks.pending }) }));
vi.mock('@/context/CartContext', () => ({ useCart: () => ({ getCart: () => mocks.cart, setBuyerIdentity: vi.fn() }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null }), PHONE_EMAIL_DOMAIN: 'phone.test' }));

function Harness() {
  const express = useExpressCheckout();
  return <><p>{useLocation().pathname}</p><button onClick={() => express.checkout()}>Buy Now</button></>;
}
const buy = () => {
  render(<MemoryRouter initialEntries={['/product/x']}><Harness /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Buy Now' }));
};
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); mocks.enabled = true; mocks.pending = false; });

describe('Buy Now with Magic Checkout', () => {
  it('opens the payment window directly, without an extra checkout page', async () => {
    mocks.start.mockResolvedValue({ status: 'dismissed' });
    buy();
    await waitFor(() => expect(mocks.start).toHaveBeenCalledWith(mocks.cart, expect.anything()));
    expect(screen.getByText('/product/x')).toBeInTheDocument();
  });
  it('falls back to the checkout page when the window cannot open', async () => {
    mocks.start.mockResolvedValue({ status: 'start_failed', message: 'Express checkout is unavailable right now.' });
    buy();
    expect(await screen.findByText('/checkout')).toBeInTheDocument();
  });
  it('never opens a second payment while one awaits confirmation', async () => {
    mocks.pending = true;
    buy();
    expect(await screen.findByText('/checkout')).toBeInTheDocument();
    expect(mocks.start).not.toHaveBeenCalled();
  });
  it('uses the checkout page when Magic Checkout is off', async () => {
    mocks.enabled = false;
    buy();
    expect(await screen.findByText('/checkout')).toBeInTheDocument();
    expect(mocks.start).not.toHaveBeenCalled();
  });
});
