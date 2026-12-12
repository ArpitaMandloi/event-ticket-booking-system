import { useState } from 'react';
import { toDateTimeLocalInput } from '../utils/formatters';

export default function EventForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Save Event',
  submitting = false,
  errorMessage = '',
}) {
  const [formData, setFormData] = useState({
    name: initialValues.name || '',
    eventCode: initialValues.eventCode || '',
    venue: initialValues.venue || '',
    category: initialValues.category || '',
    date: toDateTimeLocalInput(initialValues.date),
    ticketPrice: initialValues.ticketPrice ?? '',
    availableSeats: initialValues.availableSeats ?? '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name: formData.name.trim(),
      eventCode: formData.eventCode.trim().toUpperCase(),
      venue: formData.venue.trim(),
      category: formData.category.trim(),
      date: new Date(formData.date).toISOString(),
      ticketPrice: Number(formData.ticketPrice),
      availableSeats: Number(formData.availableSeats),
    });
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="event-name" className="block text-sm font-medium text-slate-300">
            Event Name
          </label>
          <input
            id="event-name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="Global Tech Summit"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="event-code" className="block text-sm font-medium text-slate-300">
            Event Code
          </label>
          <input
            id="event-code"
            name="eventCode"
            type="text"
            required
            value={formData.eventCode}
            onChange={handleChange}
            placeholder="TECH-2027"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="event-venue" className="block text-sm font-medium text-slate-300">
            Venue
          </label>
          <input
            id="event-venue"
            name="venue"
            type="text"
            required
            value={formData.venue}
            onChange={handleChange}
            placeholder="Grand Convention Center"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="event-category" className="block text-sm font-medium text-slate-300">
            Category
          </label>
          <input
            id="event-category"
            name="category"
            type="text"
            required
            value={formData.category}
            onChange={handleChange}
            placeholder="Technology"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="event-date" className="block text-sm font-medium text-slate-300">
            Date &amp; Time
          </label>
          <input
            id="event-date"
            name="date"
            type="datetime-local"
            required
            value={formData.date}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="event-price" className="block text-sm font-medium text-slate-300">
              Ticket Price ($)
            </label>
            <input
              id="event-price"
              name="ticketPrice"
              type="number"
              min="0"
              step="0.01"
              required
              value={formData.ticketPrice}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="event-seats" className="block text-sm font-medium text-slate-300">
              Available Seats
            </label>
            <input
              id="event-seats"
              name="availableSeats"
              type="number"
              min="0"
              step="1"
              required
              value={formData.availableSeats}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-60 md:w-auto"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
