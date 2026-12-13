import React from 'react';
import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import PincodeChecker from '@/components/checkout/PincodeChecker';
afterEach(cleanup);
it('checks PIN format without submitting the checkout form', () => {
  const submit = vi.fn(e => e.preventDefault()); const verified = vi.fn();
  render(<form onSubmit={submit}><PincodeChecker onPincodeVerified={verified} /></form>);
  fireEvent.change(screen.getByLabelText('Indian PIN code'), { target: { value: '110001' } });
  fireEvent.click(screen.getByRole('button', { name: /^Check$/ }));
  expect(submit).not.toHaveBeenCalled(); expect(verified).toHaveBeenLastCalledWith('110001', true);
});
it('invalidates an edited PIN code and rejects a leading zero', () => {
  const verified = vi.fn(); render(<PincodeChecker onPincodeVerified={verified} />);
  fireEvent.change(screen.getByLabelText('Indian PIN code'), { target: { value: '012345' } });
  fireEvent.click(screen.getByRole('button', { name: /^Check$/ }));
  expect(verified).toHaveBeenLastCalledWith('012345', false);
});
