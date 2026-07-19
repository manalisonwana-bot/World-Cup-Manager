import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DashboardCard } from '../components/ui/dashboard-card';
import { Users } from 'lucide-react';
import { describe, it, expect } from 'vitest';

describe('DashboardCard', () => {
  it('renders title and value', () => {
    render(<DashboardCard title="Total Users" value="1,234" icon={Users} />);
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByTestId('card-value-total-users')).toHaveTextContent('1,234');
  });

  it('renders description if provided', () => {
    render(<DashboardCard title="Active" value="42" icon={Users} description="Active right now" />);
    expect(screen.getByText('Active right now')).toBeInTheDocument();
  });

  it('renders trend if provided', () => {
    render(<DashboardCard title="Growth" value="500" icon={Users} trend={{ value: 15, label: 'vs last month' }} />);
    expect(screen.getByText(/↑15%/)).toBeInTheDocument();
  });
  
  it('applies variant classes correctly', () => {
    const { container } = render(<DashboardCard title="Alerts" value="5" icon={Users} variant="critical" />);
    expect(container.firstChild).toHaveClass('border-destructive/50');
  });
});