import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import { fetchUpcomingEvents } from '../services/eventService';

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadEvents() {
      try {
        const upcoming = await fetchUpcomingEvents();
        if (active) {
          setEvents(upcoming.slice(0, 3));
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load upcoming events.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadEvents();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Layout>
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/70 p-8 md:p-14">
          <p className="mb-4 inline-block rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            Event Ticket Booking System
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            Eventify – Discover Events &amp; Book Tickets Seamlessly
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
            Browse upcoming concerts, conferences, and workshops, reserve your seats instantly with
            real-time availability protection, and manage your bookings anytime.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/events"
              className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              Browse Upcoming Events
            </Link>

            {!isAuthenticated ? (
              <Link
                to="/register"
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
              >
                Create Account
              </Link>
            ) : (
              <Link
                to={isAdmin ? '/admin' : '/my-bookings'}
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
              >
                {isAdmin ? 'Open Admin Dashboard' : 'View My Bookings'}
              </Link>
            )}
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Featured Upcoming Events</h2>
            <Link to="/events" className="text-sm font-semibold text-indigo-400 hover:text-indigo-300">
              View all events →
            </Link>
          </div>

          {loading ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-slate-400">
              Loading upcoming events...
            </p>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-300">
              {error}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-slate-400">
              No upcoming events scheduled right now. Check back soon or explore the events page.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
}
