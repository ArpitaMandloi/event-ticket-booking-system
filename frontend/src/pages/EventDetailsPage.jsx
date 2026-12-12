import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import { bookEventTickets } from '../services/bookingService';
import { fetchEventById } from '../services/eventService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function EventDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [event, setEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadEvent() {
      setLoading(true);
      setError('');
      try {
        const fetched = await fetchEventById(id);
        if (active) {
          setEvent(fetched);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load event details.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadEvent();
    return () => {
      active = false;
    };
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');
    setConfirmation(null);
    setBookingLoading(true);
    try {
      const result = await bookEventTickets(id, Number(ticketCount));
      setConfirmation(result.booking);
      setEvent((prev) =>
        prev ? { ...prev, availableSeats: result.remainingSeats } : prev
      );
    } catch (err) {
      setBookingError(getErrorMessage(err, 'Booking failed.'));
    } finally {
      setBookingLoading(false);
    }
  };

  const isPastEvent = event ? new Date(event.date) <= new Date() : false;
  const isSoldOut = event ? event.availableSeats <= 0 : false;

  return (
    <Layout>
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link to="/events" className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
          ← Back to Events
        </Link>

        {loading ? (
          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-sm text-slate-400">
            Loading event details...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-300"
          >
            {error}
          </div>
        ) : (
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-7 md:col-span-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                  {event.category}
                </span>
                <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold text-white">{event.name}</h1>

              <dl className="mt-6 grid gap-4 border-t border-slate-800 pt-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500">Venue</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-200">{event.venue}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500">Date &amp; Time</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-200">
                    {formatDateTime(event.date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500">Ticket Price</dt>
                  <dd className="mt-1 text-lg font-bold text-white">
                    {formatCurrency(event.ticketPrice)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500">Availability</dt>
                  <dd
                    className={`mt-1 text-sm font-semibold ${
                      isSoldOut ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {event.availableSeats} seats available
                  </dd>
                </div>
              </dl>
            </section>

            <aside className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-lg font-bold text-white">Reserve Tickets</h2>

              {confirmation && (
                <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                  <p className="font-bold text-emerald-300">Booking Confirmed!</p>
                  <p className="mt-1">Tickets: {confirmation.ticketCount}</p>
                  <p>Total Paid: {formatCurrency(confirmation.totalPrice)}</p>
                  <Link
                    to="/my-bookings"
                    className="mt-3 inline-block text-xs font-semibold text-emerald-300 underline"
                  >
                    View in My Bookings
                  </Link>
                </div>
              )}

              {bookingError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300"
                >
                  {bookingError}
                </div>
              )}

              {!isAuthenticated ? (
                <div className="mt-5 space-y-3">
                  <p className="text-sm text-slate-400">
                    Sign in with your Eventify account to book tickets for this event.
                  </p>
                  <Link
                    to="/login"
                    className="block w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-indigo-400"
                  >
                    Sign In to Book
                  </Link>
                </div>
              ) : isPastEvent ? (
                <p className="mt-4 text-sm text-amber-300">
                  This event has already started or passed and can no longer be booked.
                </p>
              ) : isSoldOut ? (
                <p className="mt-4 text-sm text-rose-400">
                  All tickets for this event are currently sold out.
                </p>
              ) : (
                <form onSubmit={handleBook} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="ticket-quantity"
                      className="block text-sm font-medium text-slate-300"
                    >
                      Ticket Quantity
                    </label>
                    <input
                      id="ticket-quantity"
                      type="number"
                      min="1"
                      max={event.availableSeats}
                      step="1"
                      required
                      value={ticketCount}
                      onChange={(e) => setTicketCount(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm text-slate-300">
                    <span>Estimated Total</span>
                    <span className="text-base font-bold text-white">
                      {formatCurrency(Number(ticketCount || 0) * event.ticketPrice)}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-60"
                  >
                    {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                  </button>
                </form>
              )}
            </aside>
          </div>
        )}
      </main>
    </Layout>
  );
}
