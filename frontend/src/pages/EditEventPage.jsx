import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EventForm from '../components/EventForm';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import { getErrorMessage } from '../services/api';
import { fetchEventById, updateEvent } from '../services/eventService';

export default function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadEvent() {
      try {
        const fetched = await fetchEventById(id);
        if (active) {
          setEvent(fetched);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to load event for editing.'));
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

  const handleUpdate = async (payload) => {
    setError('');
    setSubmitting(true);
    try {
      await updateEvent(id, payload);
      navigate('/admin');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update event.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link to="/admin" className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
          ← Back to Admin Dashboard
        </Link>
        <h1 className="mt-4 mb-6 text-3xl font-bold text-white">Edit Event</h1>

        {loading ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-sm text-slate-400">
            Loading event data...
          </div>
        ) : event ? (
          <EventForm
            initialValues={event}
            submitLabel="Update Event"
            submitting={submitting}
            errorMessage={error}
            onSubmit={handleUpdate}
          />
        ) : (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-300"
          >
            {error || 'Event not found'}
          </div>
        )}
      </main>
    </Layout>
  );
}
