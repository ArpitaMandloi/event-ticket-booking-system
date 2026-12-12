import Navbar from '../components/Navbar';

const highlights = [
  {
    title: 'Discover Live Events',
    description:
      'Browse upcoming concerts, conferences, workshops, and community gatherings from a unified catalog.',
  },
  {
    title: 'Instant Ticket Booking',
    description:
      'Reserve seats securely with real-time availability tracking and structured booking confirmations.',
  },
  {
    title: 'Built with TDD',
    description:
      'Engineered with React, Express, MongoDB, JWT authentication, Jest, Supertest, and Vitest.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-16">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-8 md:p-14">
          <p className="mb-4 inline-block rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            Event Ticket Booking System
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            Eventify – Discover Events &amp; Book Tickets Seamlessly
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
            Welcome to Eventify. The core frontend and backend infrastructure is initialized and
            ready for event catalog, authentication, and ticket booking workflows.
          </p>
        </section>

        <section aria-label="Platform highlights" className="mt-12 grid gap-6 md:grid-cols-3">
          {highlights.map((item) => (
            <article
              key={item.title}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-indigo-500/50"
            >
              <h2 className="text-lg font-semibold text-white">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
