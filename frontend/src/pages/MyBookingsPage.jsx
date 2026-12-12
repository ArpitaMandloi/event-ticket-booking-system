import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import { getErrorMessage } from '../services/api';
import { cancelBooking, fetchMyBookings } from '../services/bookingService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadBookings() {
      try {
        const data = await fetchMyBookings();
        if (active) {
          setBookings(data);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to fetch your bookings.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadBookings();
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (bookingId) => {
    setActionError('');
    setCancellingId(bookingId);
    try {
      const result = await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId
            ? { ...item, status: result.booking.status, cancelledAt: result.booking.cancelledAt }
            : item
        )
      );
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not cancel booking.'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <Layout>
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">My Bookings</h1>
            <p className="mt-1 text-sm text-slate-400">
              Review your ticket reservations or cancel bookings before an event starts.
            </p>
          </div>
          <Link
            to="/events"
            className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            Browse More Events
          </Link>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            {actionError}
          </div>
        )}

        <section className="mt-8">
          {loading ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
              Loading your bookings...
            </p>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-300"
            >
              {error}
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center">
              <p className="text-base font-medium text-white">No bookings yet</p>
              <p className="mt-1 text-sm text-slate-400">
                Explore upcoming events and reserve your first tickets.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const event = booking.event;
                const eventStarted = event ? new Date(event.date) <= new Date() : true;
                const canCancel = booking.status === 'confirmed' && !eventStarted;

                return (
                  <article
                    key={booking._id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-6 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-bold text-white">
                          {event ? event.name : 'Event Unavailable'}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            booking.status === 'confirmed'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-slate-700/60 text-slate-300'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      {event && (
                        <p className="mt-1 text-sm text-slate-400">
                          {event.venue} • {formatDateTime(event.date)}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-400">
                        Tickets: <strong className="text-slate-200">{booking.ticketCount}</strong> ×{' '}
                        {formatCurrency(booking.ticketPriceAtBooking)} ={' '}
                        <strong className="text-white">{formatCurrency(booking.totalPrice)}</strong>{' '}
                        • Booked {formatDateTime(booking.bookedAt)}
                      </p>
                    </div>

                    <div>
                      {canCancel ? (
                        <button
                          type="button"
                          disabled={cancellingId === booking._id}
                          onClick={() => handleCancel(booking._id)}
                          className="rounded-lg border border-rose-500/50 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-60"
                        >
                          {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500">
                          {booking.status === 'cancelled'
                            ? 'Cancelled'
                            : 'Event started'}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
}
