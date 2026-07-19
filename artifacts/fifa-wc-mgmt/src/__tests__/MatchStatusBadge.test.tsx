import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MatchStatusBadge } from '../components/ui/badges';
import { describe, it, expect } from 'vitest';

describe('MatchStatusBadge', () => {
  it('renders scheduled status with correct colors', () => {
    render(<MatchStatusBadge status="scheduled" />);
    const badge = screen.getByTestId('match-badge-scheduled');
    expect(badge).toHaveTextContent(/scheduled/i);
    expect(badge).toHaveClass('text-sky-500');
  });

  it('renders live status with correct colors and animation', () => {
    render(<MatchStatusBadge status="live" />);
    const badge = screen.getByTestId('match-badge-live');
    expect(badge).toHaveTextContent(/live/i);
    expect(badge).toHaveClass('text-emerald-500');
    expect(badge).toHaveClass('animate-pulse');
  });

  it('renders completed status with correct colors', () => {
    render(<MatchStatusBadge status="completed" />);
    const badge = screen.getByTestId('match-badge-completed');
    expect(badge).toHaveTextContent(/completed/i);
    expect(badge).toHaveClass('text-slate-500');
  });
});