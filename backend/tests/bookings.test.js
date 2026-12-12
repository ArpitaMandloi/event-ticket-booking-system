const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
const Booking = require('../src/models/Booking');
const { connectTestDB, clearTestDB, closeTestDB } = require('./testDb');

const futureDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString();
};

const pastDate = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

const signToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

describe('Phase 3: Ticket Booking & Concurrency Control', () => {
  let adminUser;
  let userOne;
  let userTwo;
  let adminToken;
  let userOneToken;
  let userTwoToken;
  let upcomingEvent;
  let pastEvent;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    adminUser = await User.create({
      name: 'Booking Admin',
      email: 'admin-booking@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    userOne = await User.create({
      name: 'Buyer One',
      email: 'buyer1@example.com',
      password: 'Password123!',
      role: 'user',
    });
    userTwo = await User.create({
      name: 'Buyer Two',
      email: 'buyer2@example.com',
      password: 'Password123!',
      role: 'user',
    });

    adminToken = signToken(adminUser);
    userOneToken = signToken(userOne);
    userTwoToken = signToken(userTwo);

    upcomingEvent = await Event.create({
      name: 'Symphony Gala',
      eventCode: 'GALA-2027',
      venue: 'Royal Opera House',
      category: 'Music',
      date: futureDate(10),
      ticketPrice: 75,
      availableSeats: 10,
      createdBy: adminUser._id,
    });

    pastEvent = await Event.create({
      name: 'Expired Meetup',
      eventCode: 'OLD-2026',
      venue: 'Community Hall',
      category: 'Tech',
      date: pastDate(2),
      ticketPrice: 20,
      availableSeats: 15,
      createdBy: adminUser._id,
    });
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets successfully, stores ticket price at booking time, and decrements seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketCount: 3 });

      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.booking).toEqual(
        expect.objectContaining({
          ticketCount: 3,
          ticketPriceAtBooking: 75,
          totalPrice: 225,
          status: 'confirmed',
        })
      );
      expect(res.body.data.booking.bookedAt).toBeDefined();
      expect(res.body.data.remainingSeats).toBe(7);

      // Update event price afterwards and verify booking kept original booking-time price
      await Event.findByIdAndUpdate(upcomingEvent._id, { ticketPrice: 120 });
      const storedBooking = await Booking.findById(res.body.data.booking._id);
      expect(storedBooking.ticketPriceAtBooking).toBe(75);
      expect(storedBooking.totalPrice).toBe(225);
    });

    it('rejects unauthenticated booking requests (401)', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .send({ ticketCount: 2 });

      expect(res.statusCode).toBe(401);
      const unchanged = await Event.findById(upcomingEvent._id);
      expect(unchanged.availableSeats).toBe(10);
    });

    it('rejects invalid ticket quantities (0, negative, float) without altering seats', async () => {
      for (const invalidCount of [0, -2, 1.5, 'abc']) {
        const res = await request(app)
          .post(`/api/events/${upcomingEvent._id}/book`)
          .set('Authorization', `Bearer ${userOneToken}`)
          .send({ ticketCount: invalidCount });

        expect(res.statusCode).toBe(400);
      }

      const unchanged = await Event.findById(upcomingEvent._id);
      expect(unchanged.availableSeats).toBe(10);
    });

    it('rejects booking when requested tickets exceed available seats without altering seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketCount: 11 });

      expect(res.statusCode).toBe(400);
      const unchanged = await Event.findById(upcomingEvent._id);
      expect(unchanged.availableSeats).toBe(10);
    });

    it('rejects booking past or already-started events without altering seats', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketCount: 2 });

      expect(res.statusCode).toBe(400);
      const unchanged = await Event.findById(pastEvent._id);
      expect(unchanged.availableSeats).toBe(15);
    });

    it('prevents overselling under concurrent booking requests', async () => {
      const limitedEvent = await Event.create({
        name: 'Limited VIP Show',
        eventCode: 'VIP-LIMIT',
        venue: 'Intimate Lounge',
        category: 'Music',
        date: futureDate(5),
        ticketPrice: 100,
        availableSeats: 5,
        createdBy: adminUser._id,
      });

      // Fire 5 concurrent requests of 2 tickets each (10 requested for 5 seats)
      const requests = Array.from({ length: 5 }, (_, idx) =>
        request(app)
          .post(`/api/events/${limitedEvent._id}/book`)
          .set('Authorization', `Bearer ${idx % 2 === 0 ? userOneToken : userTwoToken}`)
          .send({ ticketCount: 2 })
      );

      const responses = await Promise.all(requests);
      const succeeded = responses.filter((r) => r.statusCode === 201);
      const rejected = responses.filter((r) => r.statusCode === 400);

      expect(succeeded).toHaveLength(2);
      expect(rejected).toHaveLength(3);

      const refreshedEvent = await Event.findById(limitedEvent._id);
      expect(refreshedEvent.availableSeats).toBe(1);

      const confirmedBookings = await Booking.find({
        event: limitedEvent._id,
        status: 'confirmed',
      });
      const totalBooked = confirmedBookings.reduce((sum, b) => sum + b.ticketCount, 0);
      expect(totalBooked).toBe(4);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats and forbids non-admin users', async () => {
      const forbidden = await request(app)
        .post(`/api/events/${upcomingEvent._id}/add-seats`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ seats: 5 });
      expect(forbidden.statusCode).toBe(403);

      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 5 });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.event.availableSeats).toBe(15);
    });
  });

  describe('GET /api/bookings/me and POST /api/bookings/:id/cancel', () => {
    it('returns bookings belonging only to the authenticated user', async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketCount: 2 });

      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userTwoToken}`)
        .send({ ticketCount: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userOneToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.bookings).toHaveLength(1);
      expect(res.body.data.bookings[0].ticketCount).toBe(2);
      expect(res.body.data.bookings[0].event.name).toBe('Symphony Gala');
    });

    it('enforces booking ownership on cancellation (403 for non-owner)', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketCount: 4 });

      const bookingId = bookRes.body.data.booking._id;

      const cancelByOther = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userTwoToken}`);

      expect(cancelByOther.statusCode).toBe(403);

      const refreshedEvent = await Event.findById(upcomingEvent._id);
      expect(refreshedEvent.availableSeats).toBe(6);
    });

    it('cancels booking, restores seats, and rejects duplicate cancellation', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketCount: 4 });

      const bookingId = bookRes.body.data.booking._id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userOneToken}`);

      expect(cancelRes.statusCode).toBe(200);
      expect(cancelRes.body.data.booking.status).toBe('cancelled');
      expect(cancelRes.body.data.event.availableSeats).toBe(10);

      // Duplicate cancellation must fail and must NOT restore seats twice
      const duplicateCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userOneToken}`);

      expect(duplicateCancel.statusCode).toBe(400);
      const refreshedEvent = await Event.findById(upcomingEvent._id);
      expect(refreshedEvent.availableSeats).toBe(10);
    });

    it('prevents cancellation after event has started', async () => {
      const startedBooking = await Booking.create({
        user: userOne._id,
        event: pastEvent._id,
        ticketCount: 2,
        ticketPriceAtBooking: pastEvent.ticketPrice,
        totalPrice: 40,
        status: 'confirmed',
      });

      const res = await request(app)
        .post(`/api/bookings/${startedBooking._id}/cancel`)
        .set('Authorization', `Bearer ${userOneToken}`);

      expect(res.statusCode).toBe(400);
      const unchangedBooking = await Booking.findById(startedBooking._id);
      expect(unchangedBooking.status).toBe('confirmed');
    });
  });
});
