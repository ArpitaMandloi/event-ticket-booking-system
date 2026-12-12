import { Link } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function EventCard({ event }) {
  const isSoldOut = event.availableSeats <= 0;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-indigo-500/50">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-white">{event.name}</h3>
        <p className="mt-1 text-sm text-slate-400">{event.venue}</p>
        <p className="mt-2 text-xs text-slate-400">{formatDateTime(event.date)}</p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
        <div>
          <p className="text-lg font-bold text-white">{formatCurrency(event.ticketPrice)}</p>
          <p
            className={`text-xs font-medium ${
              isSoldOut ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {isSoldOut ? 'Sold Out' : `${event.availableSeats} seats left`}
          </p>
        </div>

        <Link
          to={`/events/${event._id}`}
          className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400"
        >
          View &amp; Book
        </Link>
      </div>
    </article>
  );
}
