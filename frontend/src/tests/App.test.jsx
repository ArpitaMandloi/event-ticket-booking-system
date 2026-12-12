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

const renderWithRouter = (initialRoute = '/') =>
  render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );

describe('App routing and page rendering', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: { status: 'success', data: { events: [] } } });
  });

  it('renders the Eventify landing page on root route', async () => {
    renderWithRouter('/');
    expect(
      await screen.findByRole('heading', {
        name: /Eventify – Discover Events & Book Tickets Seamlessly/i,
      })
    ).toBeInTheDocument();
  });

  it('renders the Login page on /login', async () => {
    renderWithRouter('/login');
    expect(await screen.findByRole('heading', { name: /Sign In to Eventify/i })).toBeInTheDocument();
  });

  it('renders the Register page on /register', async () => {
    renderWithRouter('/register');
    expect(await screen.findByRole('heading', { name: /Create Your Eventify Account/i })).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes', async () => {
    renderWithRouter('/does-not-exist');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument();
    });
  });
});
