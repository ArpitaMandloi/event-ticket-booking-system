import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EventForm from '../components/EventForm';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import { getErrorMessage } from '../services/api';
import { createEvent } from '../services/eventService';

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (payload) => {
    setError('');
    setSubmitting(true);
    try {
      await createEvent(payload);
      navigate('/admin');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create event.'));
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
        <h1 className="mt-4 mb-6 text-3xl font-bold text-white">Create New Event</h1>

        <EventForm
          submitLabel="Create Event"
          submitting={submitting}
          errorMessage={error}
          onSubmit={handleCreate}
        />
      </main>
    </Layout>
  );
}
