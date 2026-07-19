import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { GateBadge } from '../components/ui/badges';
import { describe, it, expect } from 'vitest';

describe('GateBadge', () => {
  it('renders open status with correct colors', () => {
    render(<GateBadge status="open" />);
    const badge = screen.getByTestId('gate-badge-open');
    expect(badge).toHaveTextContent(/open/i);
    expect(badge).toHaveClass('text-emerald-500');
  });

  it('renders closed status with correct colors', () => {
    render(<GateBadge status="closed" />);
    const badge = screen.getByTestId('gate-badge-closed');
    expect(badge).toHaveTextContent(/closed/i);
    expect(badge).toHaveClass('text-slate-500');
  });

  it('renders maintenance status with correct colors', () => {
    render(<GateBadge status="maintenance" />);
    const badge = screen.getByTestId('gate-badge-maintenance');
    expect(badge).toHaveTextContent(/maintenance/i);
    expect(badge).toHaveClass('text-amber-500');
  });
});