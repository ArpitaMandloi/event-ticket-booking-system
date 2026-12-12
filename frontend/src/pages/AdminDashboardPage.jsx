import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import { getErrorMessage } from '../services/api';
import { addEventSeats, deleteEvent, searchEvents } from '../services/eventService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [seatInputs, setSeatInputs] = useState({});

  const loadAllEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await searchEvents({});
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load events for admin dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllEvents();
  }, []);

  const handleDelete = async (eventId, eventName) => {
    setError('');
    setFeedback('');
    try {
      await deleteEvent(eventId);
      setEvents((prev) => prev.filter((e) => e._id !== eventId));
      setFeedback(`Deleted event "${eventName}".`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete event.'));
    }
  };

  const handleAddSeats = async (eventId) => {
    const seats = Number(seatInputs[eventId] || 10);
    setError('');
    setFeedback('');
    try {
      const updated = await addEventSeats(eventId, seats);
      setEvents((prev) => prev.map((e) => (e._id === eventId ? updated : e)));
      setFeedback(`Added ${seats} seats to "${updated.name}".`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add seats.'));
    }
  };

  return (
    <Layout>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Event Dashboard</h1>
            <p className="mt-1 text-sm text-slate-400">
              Create, update, delete events, and manage seat inventory.
            </p>
          </div>
          <Link
            to="/admin/events/new"
            className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            + Create Event
          </Link>
        </div>

        {feedback && (
          <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {feedback}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            {error}
          </div>
        )}

        <section className="mt-8">
          {loading ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
              Loading admin events...
            </p>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center">
              <p className="text-base font-medium text-white">No events found</p>
              <p className="mt-1 text-sm text-slate-400">
                Create your first event to start accepting bookings.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Event</th>
                    <th className="px-5 py-3.5">Venue &amp; Date</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Seats</th>
                    <th className="px-5 py-3.5">Add Seats</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {events.map((event) => (
                    <tr key={event._id} className="hover:bg-slate-900/90">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-white">{event.name}</p>
                        <p className="font-mono text-xs text-slate-400">
                          {event.eventCode} • {event.category}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-slate-300">
                        <p>{event.venue}</p>
                        <p className="text-xs text-slate-400">{formatDateTime(event.date)}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-white">
                        {formatCurrency(event.ticketPrice)}
                      </td>
                      <td className="px-5 py-4 text-slate-200">{event.availableSeats}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            aria-label={`Add seats for ${event.name}`}
                            value={seatInputs[event._id] ?? 10}
                            onChange={(e) =>
                              setSeatInputs((prev) => ({ ...prev, [event._id]: e.target.value }))
                            }
                            className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSeats(event._id)}
                            className="rounded border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20"
                          >
                            + Add
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/admin/events/${event._id}/edit`}
                            className="rounded border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(event._id, event.name)}
                            className="rounded border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
}
