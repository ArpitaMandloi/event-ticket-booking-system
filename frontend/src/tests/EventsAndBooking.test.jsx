import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import api from '../services/api';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
  };
});

const sampleEvent = {
  _id: 'evt-1',
  name: 'Neon Synth Concert',
  eventCode: 'NEON-2027',
  venue: 'Skyline Arena',
  category: 'Music',
  date: '2027-06-15T19:00:00.000Z',
  ticketPrice: 50,
  availableSeats: 20,
};

const renderWithRoute = (route) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );

describe('Event listing, search, and booking interactions', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders upcoming events and searches using filters', async () => {
    api.get.mockResolvedValueOnce({
      data: { status: 'success', data: { events: [sampleEvent] } },
    });
    api.get.mockResolvedValueOnce({
      data: { status: 'success', data: { events: [sampleEvent] } },
    });

    renderWithRoute('/events');

    expect(await screen.findByText(/Neon Synth Concert/i)).toBeInTheDocument();
    expect(screen.getByText(/Skyline Arena/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Search by event name/i), {
      target: { value: 'Neon' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Apply Filters/i }));

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith(
        '/events/search',
        expect.objectContaining({
          params: expect.objectContaining({ name: 'Neon' }),
        })
      );
    });
  });

  it('allows authenticated user to book tickets on event details page', async () => {
    localStorage.setItem('eventify_token', 'user-token');
    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { user: { id: 'u1', name: 'Buyer', email: 'buyer@example.com', role: 'user' } },
          },
        });
      }
      if (url === '/events/evt-1') {
        return Promise.resolve({
          data: { status: 'success', data: { event: sampleEvent } },
        });
      }
      return Promise.resolve({ data: { status: 'success', data: { events: [] } } });
    });

    api.post.mockResolvedValueOnce({
      data: {
        status: 'success',
        data: {
          booking: {
            _id: 'bk-1',
            ticketCount: 2,
            ticketPriceAtBooking: 50,
            totalPrice: 100,
            status: 'confirmed',
          },
          remainingSeats: 18,
        },
      },
    });

    renderWithRoute('/events/evt-1');

    expect(await screen.findByText(/Neon Synth Concert/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Ticket Quantity/i), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/events/evt-1/book', { ticketCount: 2 });
    });
    expect(await screen.findByText(/Booking Confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/18 seats available/i)).toBeInTheDocument();
  });

  it('allows user to cancel an upcoming confirmed booking on My Bookings page', async () => {
    localStorage.setItem('eventify_token', 'user-token');
    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { user: { id: 'u1', name: 'Buyer', email: 'buyer@example.com', role: 'user' } },
          },
        });
      }
      if (url === '/bookings/me') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: {
              bookings: [
                {
                  _id: 'bk-10',
                  ticketCount: 2,
                  ticketPriceAtBooking: 50,
                  totalPrice: 100,
                  status: 'confirmed',
                  bookedAt: '2026-12-12T10:00:00.000Z',
                  event: sampleEvent,
                },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: { status: 'success', data: { events: [] } } });
    });

    api.post.mockResolvedValueOnce({
      data: {
        status: 'success',
        data: {
          booking: { _id: 'bk-10', status: 'cancelled', cancelledAt: '2026-12-12T11:00:00.000Z' },
        },
      },
    });

    renderWithRoute('/my-bookings');

    expect(await screen.findByText(/Neon Synth Concert/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Cancel Booking/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/bookings/bk-10/cancel');
    });
    expect(await screen.findAllByText(/cancelled/i)).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Cancel Booking/i })).not.toBeInTheDocument();
  });
});
