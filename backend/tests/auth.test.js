const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');
const { connectTestDB, clearTestDB, closeTestDB } = require('./testDb');

describe('Phase 1: Authentication & Authorization', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, and returns JWT without exposing password hash', async () => {
      const payload = {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      };

      const res = await request(app).post('/api/auth/register').send(payload);

      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Alice Johnson',
          email: 'alice@example.com',
          role: 'user',
        })
      );
      expect(res.body.data.user.password).toBeUndefined();

      const savedUser = await User.findOne({ email: 'alice@example.com' }).select('+password');
      expect(savedUser).not.toBeNull();
      expect(savedUser.password).not.toBe('Password123!');
      expect(savedUser.password.startsWith('$2')).toBe(true);
    });

    it('rejects duplicate email registration with 409', async () => {
      const payload = {
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'Password123!',
      };

      await request(app).post('/api/auth/register').send(payload);
      const duplicateRes = await request(app).post('/api/auth/register').send(payload);

      expect(duplicateRes.statusCode).toBe(409);
      expect(duplicateRes.body.status).toBe('error');
    });

    it('rejects invalid registration input using Joi validation', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await User.create({
        name: 'Carol User',
        email: 'carol@example.com',
        password: 'SecretPassword1!',
        role: 'user',
      });
    });

    it('logs in with valid credentials and returns JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'carol@example.com',
        password: 'SecretPassword1!',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.password).toBeUndefined();

      const decoded = jwt.verify(res.body.data.token, process.env.JWT_SECRET);
      expect(decoded.role).toBe('user');
    });

    it('rejects invalid password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'carol@example.com',
        password: 'WrongPassword!',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.status).toBe('error');
    });

    it('rejects non-existent email with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'unknown@example.com',
        password: 'SecretPassword1!',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.status).toBe('error');
    });
  });

  describe('JWT Authentication & Role Authorization Middleware', () => {
    it('rejects protected /api/auth/me without token (401)', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
    });

    it('rejects protected /api/auth/me with invalid token (401)', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(res.statusCode).toBe(401);
    });

    it('returns current user on /api/auth/me with valid token', async () => {
      const user = await User.create({
        name: 'Dan Member',
        email: 'dan@example.com',
        password: 'Password123!',
        role: 'user',
      });
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '1d',
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.user.email).toBe('dan@example.com');
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('denies non-admin user access to admin-only route (403)', async () => {
      const user = await User.create({
        name: 'Regular User',
        email: 'regular@example.com',
        password: 'Password123!',
        role: 'user',
      });
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '1d',
      });

      const res = await request(app)
        .get('/api/auth/admin-check')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(403);
    });

    it('allows admin user access to admin-only route (200)', async () => {
      const admin = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'Password123!',
        role: 'admin',
      });
      const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, {
        expiresIn: '1d',
      });

      const res = await request(app)
        .get('/api/auth/admin-check')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.role).toBe('admin');
    });
  });
});
