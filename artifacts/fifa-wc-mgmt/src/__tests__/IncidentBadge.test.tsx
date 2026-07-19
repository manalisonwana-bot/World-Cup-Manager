import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IncidentBadge } from '../components/ui/badges';
import { describe, it, expect } from 'vitest';

describe('IncidentBadge', () => {
  it('renders critical severity with correct colors', () => {
    render(<IncidentBadge severity="critical" />);
    const badge = screen.getByTestId('incident-badge-critical');
    expect(badge).toHaveTextContent(/critical/i);
    expect(badge).toHaveClass('text-red-500');
  });

  it('renders high severity with correct colors', () => {
    render(<IncidentBadge severity="high" />);
    const badge = screen.getByTestId('incident-badge-high');
    expect(badge).toHaveTextContent(/high/i);
    expect(badge).toHaveClass('text-orange-500');
  });

  it('renders medium severity with correct colors', () => {
    render(<IncidentBadge severity="medium" />);
    const badge = screen.getByTestId('incident-badge-medium');
    expect(badge).toHaveTextContent(/medium/i);
    expect(badge).toHaveClass('text-amber-500');
  });

  it('renders low severity with correct colors', () => {
    render(<IncidentBadge severity="low" />);
    const badge = screen.getByTestId('incident-badge-low');
    expect(badge).toHaveTextContent(/low/i);
    expect(badge).toHaveClass('text-slate-500');
  });
});