import api from './api';

export async function bookEventTickets(eventId, ticketCount) {
  const { data } = await api.post(`/events/${eventId}/book`, { ticketCount });
  return data.data;
}

export async function fetchMyBookings() {
  const { data } = await api.get('/bookings/me');
  return data.data.bookings;
}

export async function cancelBooking(bookingId) {
  const { data } = await api.post(`/bookings/${bookingId}/cancel`);
  return data.data;
}
