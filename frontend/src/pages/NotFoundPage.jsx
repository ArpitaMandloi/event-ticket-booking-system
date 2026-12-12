import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-400">404</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Page Not Found</h1>
        <p className="mt-3 text-sm text-slate-400">
          The page you requested does not exist in Eventify.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          Back to Home
        </Link>
      </main>
    </div>
  );
}
