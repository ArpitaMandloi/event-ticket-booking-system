import { render, screen, waitFor } from '@testing-library/react';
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

const renderWithRoute = (route) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );

describe('Role-based Admin UI', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('hides Admin Dashboard link and blocks /admin for non-admin user', async () => {
    localStorage.setItem('eventify_token', 'regular-token');
    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { user: { id: 'u1', name: 'Regular', email: 'reg@example.com', role: 'user' } },
          },
        });
      }
      return Promise.resolve({ data: { status: 'success', data: { events: [] } } });
    });

    renderWithRoute('/admin');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          name: /Eventify – Discover Events & Book Tickets Seamlessly/i,
        })
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole('link', { name: /Admin Dashboard/i })).not.toBeInTheDocument();
  });

  it('shows Admin Dashboard and Create Event controls for admin users', async () => {
    localStorage.setItem('eventify_token', 'admin-token');
    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { user: { id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'admin' } },
          },
        });
      }
      if (url === '/events/search') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: {
              events: [
                {
                  _id: 'evt-99',
                  name: 'Admin Summit',
                  eventCode: 'ADM-99',
                  venue: 'Center Hall',
                  category: 'Tech',
                  date: '2027-07-01T10:00:00.000Z',
                  ticketPrice: 120,
                  availableSeats: 40,
                },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: { status: 'success', data: { events: [] } } });
    });

    renderWithRoute('/admin');

    expect(await screen.findByRole('heading', { name: /Admin Event Dashboard/i })).toBeInTheDocument();
    expect(await screen.findByText(/Admin Summit/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Create Event/i })).toBeInTheDocument();
  });

  it('renders Create Event page for admin users', async () => {
    localStorage.setItem('eventify_token', 'admin-token');
    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { user: { id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'admin' } },
          },
        });
      }
      return Promise.resolve({ data: { status: 'success', data: { events: [] } } });
    });

    renderWithRoute('/admin/events/new');

    expect(await screen.findByRole('heading', { name: /Create New Event/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Event Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Event Code/i)).toBeInTheDocument();
  });
});
