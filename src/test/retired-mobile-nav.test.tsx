import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import MobileBottomNav from '@/components/layout/MobileBottomNav';

afterEach(cleanup);

describe('retired mobile shortcut dock', () => {
  it('never reveals Home/Search/Cart/Account shortcuts after interaction', () => {
    render(<MobileBottomNav />);
    fireEvent.pointerDown(window);
    fireEvent.scroll(window);
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Account' })).not.toBeInTheDocument();
  });
});