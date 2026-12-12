import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-white"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-sm font-extrabold text-white">
            E
          </span>
          <span>Eventify</span>
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium text-slate-300">
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
            Infrastructure Ready
          </span>
        </div>
      </nav>
    </header>
  );
}
