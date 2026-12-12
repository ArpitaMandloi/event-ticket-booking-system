import api from './api';

export async function fetchUpcomingEvents() {
  const { data } = await api.get('/events');
  return data.data.events;
}

export async function searchEvents(filters = {}) {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) {
      params[key] = value;
    }
  });
  const { data } = await api.get('/events/search', { params });
  return data.data.events;
}

export async function fetchEventById(id) {
  const { data } = await api.get(`/events/${id}`);
  return data.data.event;
}

export async function createEvent(payload) {
  const { data } = await api.post('/events', payload);
  return data.data.event;
}

export async function updateEvent(id, payload) {
  const { data } = await api.put(`/events/${id}`, payload);
  return data.data.event;
}

export async function deleteEvent(id) {
  const { data } = await api.delete(`/events/${id}`);
  return data;
}

export async function addEventSeats(id, seats) {
  const { data } = await api.post(`/events/${id}/add-seats`, { seats });
  return data.data.event;
}
