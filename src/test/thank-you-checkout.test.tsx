import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useMagicCheckout } from '@/hooks/useMagicCheckout';
import type { ShopifyCart } from '@/lib/shopify-storefront';

const mocks = vi.hoisted(() => ({ clearCart: vi.fn(), start: vi.fn(), retry: vi.fn() }));
vi.mock('@/context/CartContext', () => ({ useCart: () => ({ clearCart: mocks.clearCart }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/magic-checkout', () => ({
  openMagicCheckout: mocks.start, retryCompletion: mocks.retry,
  loadMagicScript: vi.fn(), hasPendingCompletion: () => false,
}));
function CheckoutHarness() {
  const magic = useMagicCheckout();
  const location = useLocation();
  return <><p>{location.pathname}</p><button onClick={() => magic.start({} as ShopifyCart, {})}>Pay</button><button onClick={magic.retry}>Retry</button></>;
}
function show() {
  render(<MemoryRouter initialEntries={['/checkout']}><Routes>
    <Route path="/checkout" element={<CheckoutHarness />} />
    <Route path="/order-confirmation/:orderNumber" element={<CheckoutHarness />} />
  </Routes></MemoryRouter>);
}
afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());
describe('confirmed payment thank you navigation', () => {
  it('opens the Thank You page and clears the paid cart when the order has no hosted link', async () => {
    mocks.start.mockResolvedValue({ status: 'confirmed_no_link', orderName: '#1009', message: 'Confirmed' });
    show(); fireEvent.click(screen.getByRole('button', { name: /^Pay$/ }));
    expect(await screen.findByText('/order-confirmation/1009')).toBeInTheDocument();
    expect(mocks.clearCart).toHaveBeenCalledTimes(1);
  });
  it('also opens the Thank You page after successful retry confirmation', async () => {
    mocks.retry.mockResolvedValue({ status: 'confirmed_no_link', orderName: '#1010', message: 'Confirmed' });
    show(); fireEvent.click(screen.getByRole('button', { name: /^Retry$/ }));
    expect(await screen.findByText('/order-confirmation/1010')).toBeInTheDocument();
    expect(mocks.clearCart).toHaveBeenCalledTimes(1);
  });
  it.each(['completion_uncertain', 'start_failed', 'dismissed'])('does not thank the customer or clear the cart for %s', async status => {
    mocks.start.mockResolvedValue({ status, message: 'Not confirmed' });
    show(); fireEvent.click(screen.getByRole('button', { name: /^Pay$/ }));
    await waitFor(() => expect(mocks.start).toHaveBeenCalledTimes(1));
    expect(screen.getByText('/checkout')).toBeInTheDocument();
    expect(mocks.clearCart).not.toHaveBeenCalled();
  });
});
