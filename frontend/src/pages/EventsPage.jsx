import { useEffect, useState } from 'react';
import EventCard from '../components/EventCard';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import { getErrorMessage } from '../services/api';
import { fetchUpcomingEvents, searchEvents } from '../services/eventService';

const initialFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function EventsPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUpcoming = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchUpcomingEvents();
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch events.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUpcoming();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const normalizedFilters = {
        ...filters,
        startDate: filters.startDate ? `${filters.startDate}T00:00:00.000Z` : '',
        endDate: filters.endDate ? `${filters.endDate}T23:59:59.999Z` : '',
      };
      const results = await searchEvents(normalizedFilters);
      setEvents(results);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to search events.'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(initialFilters);
    loadUpcoming();
  };

  const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none';

  return (
    <Layout>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Upcoming Events</h1>
          <p className="mt-1 text-sm text-slate-400">
            Search by event name, venue, category, date range, or ticket price.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              name="name"
              type="text"
              value={filters.name}
              onChange={handleFilterChange}
              placeholder="Search by event name"
              className={inputClass}
            />
            <input
              name="venue"
              type="text"
              value={filters.venue}
              onChange={handleFilterChange}
              placeholder="Filter by venue"
              className={inputClass}
            />
            <input
              name="category"
              type="text"
              value={filters.category}
              onChange={handleFilterChange}
              placeholder="Category (e.g. Music, Tech)"
              className={inputClass}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                name="minPrice"
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={handleFilterChange}
                placeholder="Min $"
                className={inputClass}
              />
              <input
                name="maxPrice"
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                placeholder="Max $"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="filter-start-date" className="mb-1 block text-xs text-slate-400">
                From Date
              </label>
              <input
                id="filter-start-date"
                name="startDate"
                type="date"
                value={filters.startDate}
                onChange={handleFilterChange}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="filter-end-date" className="mb-1 block text-xs text-slate-400">
                To Date
              </label>
              <input
                id="filter-end-date"
                name="endDate"
                type="date"
                value={filters.endDate}
                onChange={handleFilterChange}
                className={inputClass}
              />
            </div>
            <div className="flex items-end gap-3 sm:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-indigo-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                Apply Filters
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Reset
              </button>
            </div>
          </div>
        </form>

        <section className="mt-8">
          {loading ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
              Loading events...
            </p>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-300"
            >
              {error}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center">
              <p className="text-base font-medium text-white">No matching events found</p>
              <p className="mt-1 text-sm text-slate-400">
                Try clearing your filters or check back later for newly published events.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
