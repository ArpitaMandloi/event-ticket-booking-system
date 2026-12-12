const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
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

describe('Phase 2: Event Management APIs', () => {
  let adminToken;
  let userToken;
  let adminUser;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    adminUser = await User.create({
      name: 'Admin Manager',
      email: 'admin-events@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    const regularUser = await User.create({
      name: 'Regular Attendee',
      email: 'user-events@example.com',
      password: 'Password123!',
      role: 'user',
    });

    adminToken = signToken(adminUser);
    userToken = signToken(regularUser);
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('POST /api/events', () => {
    it('allows admin to create a valid event', async () => {
      const payload = {
        name: 'Tech Summit 2027',
        eventCode: 'tech-2027',
        venue: 'Grand Convention Center',
        category: 'Technology',
        date: futureDate(10),
        ticketPrice: 99.5,
        availableSeats: 150,
      };

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.event).toEqual(
        expect.objectContaining({
          name: 'Tech Summit 2027',
          eventCode: 'TECH-2027',
          venue: 'Grand Convention Center',
          category: 'Technology',
          ticketPrice: 99.5,
          availableSeats: 150,
        })
      );
    });

    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/events').send({
        name: 'Unauthorized Event',
        eventCode: 'UNAUTH-01',
        venue: 'Hall A',
        category: 'Music',
        date: futureDate(5),
        ticketPrice: 20,
        availableSeats: 50,
      });

      expect(res.statusCode).toBe(401);
    });

    it('rejects non-admin user requests with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'User Event',
          eventCode: 'USER-01',
          venue: 'Hall A',
          category: 'Music',
          date: futureDate(5),
          ticketPrice: 20,
          availableSeats: 50,
        });

      expect(res.statusCode).toBe(403);
    });

    it('rejects duplicate eventCode with 409', async () => {
      await Event.create({
        name: 'First Concert',
        eventCode: 'CONCERT-100',
        venue: 'Arena One',
        category: 'Music',
        date: futureDate(7),
        ticketPrice: 50,
        availableSeats: 100,
        createdBy: adminUser._id,
      });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Second Concert',
          eventCode: 'concert-100',
          venue: 'Arena Two',
          category: 'Music',
          date: futureDate(8),
          ticketPrice: 60,
          availableSeats: 120,
        });

      expect(res.statusCode).toBe(409);
    });

    it('rejects invalid event payload with 400', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'A',
          eventCode: '',
          ticketPrice: -10,
          availableSeats: -5,
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/events and GET /api/events/:id', () => {
    it('returns only upcoming events sorted ascending by date', async () => {
      await Event.create([
        {
          name: 'Past Expo',
          eventCode: 'PAST-01',
          venue: 'Old Hall',
          category: 'Business',
          date: pastDate(3),
          ticketPrice: 30,
          availableSeats: 40,
          createdBy: adminUser._id,
        },
        {
          name: 'Later Festival',
          eventCode: 'LATER-01',
          venue: 'City Park',
          category: 'Music',
          date: futureDate(15),
          ticketPrice: 75,
          availableSeats: 200,
          createdBy: adminUser._id,
        },
        {
          name: 'Soon Workshop',
          eventCode: 'SOON-01',
          venue: 'Studio B',
          category: 'Workshop',
          date: futureDate(3),
          ticketPrice: 25,
          availableSeats: 30,
          createdBy: adminUser._id,
        },
      ]);

      const res = await request(app).get('/api/events');

      expect(res.statusCode).toBe(200);
      expect(res.body.data.events).toHaveLength(2);
      expect(res.body.data.events[0].eventCode).toBe('SOON-01');
      expect(res.body.data.events[1].eventCode).toBe('LATER-01');
    });

    it('returns single event details by id and 404 for unknown id', async () => {
      const event = await Event.create({
        name: 'Design Meetup',
        eventCode: 'DESIGN-01',
        venue: 'Loft Hub',
        category: 'Design',
        date: futureDate(6),
        ticketPrice: 15,
        availableSeats: 60,
        createdBy: adminUser._id,
      });

      const foundRes = await request(app).get(`/api/events/${event._id}`);
      expect(foundRes.statusCode).toBe(200);
      expect(foundRes.body.data.event.eventCode).toBe('DESIGN-01');

      const notFoundRes = await request(app).get('/api/events/507f1f77bcf86cd799439011');
      expect(notFoundRes.statusCode).toBe(404);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await Event.create([
        {
          name: 'Indie Rock Night',
          eventCode: 'ROCK-01',
          venue: 'Blue Note Club',
          category: 'Music',
          date: '2027-02-10T19:00:00.000Z',
          ticketPrice: 40,
          availableSeats: 100,
          createdBy: adminUser._id,
        },
        {
          name: 'Cloud Architecture Conf',
          eventCode: 'CLOUD-01',
          venue: 'Tech Convention Center',
          category: 'Technology',
          date: '2027-03-15T09:00:00.000Z',
          ticketPrice: 180,
          availableSeats: 250,
          createdBy: adminUser._id,
        },
        {
          name: 'Acoustic Jazz Evening',
          eventCode: 'JAZZ-01',
          venue: 'Blue Note Club',
          category: 'Music',
          date: '2027-04-20T20:00:00.000Z',
          ticketPrice: 65,
          availableSeats: 80,
          createdBy: adminUser._id,
        },
      ]);
    });

    it('filters by name, venue, category, date range, and price range', async () => {
      const byName = await request(app).get('/api/events/search?name=jazz');
      expect(byName.statusCode).toBe(200);
      expect(byName.body.data.events).toHaveLength(1);
      expect(byName.body.data.events[0].eventCode).toBe('JAZZ-01');

      const byVenueAndCategory = await request(app).get(
        '/api/events/search?venue=blue%20note&category=Music'
      );
      expect(byVenueAndCategory.statusCode).toBe(200);
      expect(byVenueAndCategory.body.data.events).toHaveLength(2);

      const byDateRange = await request(app).get(
        '/api/events/search?startDate=2027-03-01T00:00:00.000Z&endDate=2027-03-31T23:59:59.999Z'
      );
      expect(byDateRange.statusCode).toBe(200);
      expect(byDateRange.body.data.events).toHaveLength(1);
      expect(byDateRange.body.data.events[0].eventCode).toBe('CLOUD-01');

      const byPriceRange = await request(app).get(
        '/api/events/search?minPrice=35&maxPrice=70'
      );
      expect(byPriceRange.statusCode).toBe(200);
      expect(byPriceRange.body.data.events).toHaveLength(2);
    });

    it('rejects invalid price range where minPrice > maxPrice', async () => {
      const res = await request(app).get('/api/events/search?minPrice=100&maxPrice=50');
      expect(res.statusCode).toBe(400);
    });
  });

  describe('PUT /api/events/:id and DELETE /api/events/:id', () => {
    let event;

    beforeEach(async () => {
      event = await Event.create({
        name: 'Initial Event',
        eventCode: 'INIT-01',
        venue: 'Main Hall',
        category: 'Conference',
        date: futureDate(12),
        ticketPrice: 55,
        availableSeats: 90,
        createdBy: adminUser._id,
      });
    });

    it('allows admin to update an event and rejects non-admin with 403', async () => {
      const forbiddenRes = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ ticketPrice: 70 });
      expect(forbiddenRes.statusCode).toBe(403);

      const updateRes = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Event Name', ticketPrice: 70 });

      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.data.event.name).toBe('Updated Event Name');
      expect(updateRes.body.data.event.ticketPrice).toBe(70);
    });

    it('allows admin to delete an event and rejects non-admin with 403', async () => {
      const forbiddenRes = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbiddenRes.statusCode).toBe(403);

      const deleteRes = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleteRes.statusCode).toBe(200);

      const checkRes = await request(app).get(`/api/events/${event._id}`);
      expect(checkRes.statusCode).toBe(404);
    });
  });
});
