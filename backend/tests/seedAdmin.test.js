const User = require('../src/models/User');
const { seedAdminUser } = require('../src/scripts/seedAdmin');
const { connectTestDB, clearTestDB, closeTestDB } = require('./testDb');

describe('Admin seeding utility', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await closeTestDB();
  });

  it('creates a new admin user with hashed password', async () => {
    const admin = await seedAdminUser({
      name: 'Reviewer Admin',
      email: 'reviewer-admin@example.com',
      password: 'AdminPassword123!',
    });

    expect(admin.role).toBe('admin');
    expect(admin.email).toBe('reviewer-admin@example.com');

    const stored = await User.findById(admin._id).select('+password');
    expect(stored.password).not.toBe('AdminPassword123!');
    expect(await stored.comparePassword('AdminPassword123!')).toBe(true);
  });

  it('promotes an existing user to admin role', async () => {
    await User.create({
      name: 'Existing User',
      email: 'promote@example.com',
      password: 'UserPass123!',
      role: 'user',
    });

    const promoted = await seedAdminUser({
      name: 'Existing User',
      email: 'promote@example.com',
      password: 'NewAdminPass123!',
    });

    expect(promoted.role).toBe('admin');
  });

  it('throws an error when email or password is missing', async () => {
    await expect(seedAdminUser({ name: 'No Pass', email: 'a@example.com' })).rejects.toThrow();
  });
});
