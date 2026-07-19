import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi, describe, it, expect } from 'vitest';
import Stadiums from '../pages/Stadiums';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock the API client
vi.mock('@workspace/api-client-react', () => ({
  useListStadiums: vi.fn(() => ({
    data: [
      { id: 1, name: 'Estadio Azteca', city: 'Mexico City', country: 'Mexico', capacity: 83264, lat: 19.3029, lng: -99.1505, createdAt: '2023-01-01' }
    ],
    isLoading: false
  })),
  useCreateStadium: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useUpdateStadium: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useDeleteStadium: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  getListStadiumsQueryKey: vi.fn(() => ['stadiums'])
}));

// Provide a router context mock if needed, but Stadiums doesn't strictly need wouter here unless it uses Link.
// It uses Dialog which needs no router.
const queryClient = new QueryClient();

describe('StadiumCard (via Stadiums page)', () => {
  it('renders stadium data and iframe correctly', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <Stadiums />
      </QueryClientProvider>
    );
    
    // Check stadium details
    expect(screen.getByText('Estadio Azteca')).toBeInTheDocument();
    expect(screen.getByText(/Mexico City, Mexico/i)).toBeInTheDocument();
    expect(screen.getByText('83,264')).toBeInTheDocument();
    
    // Check iframe
    const iframe = screen.getByTitle(/Stadium location on Google Maps: Estadio Azteca/i);
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', expect.stringContaining('q=19.3029,-99.1505'));
  });
});