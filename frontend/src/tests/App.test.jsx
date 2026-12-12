import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('App routing and landing page', () => {
  it('renders the Eventify landing page on root route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Eventify – Discover Events & Book Tickets Seamlessly/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Discover Live Events/i)).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument();
  });
});
