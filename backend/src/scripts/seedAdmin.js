const dotenv = require('dotenv');
const User = require('../models/User');
const { connectDB, disconnectDB } = require('../config/db');

dotenv.config({ quiet: true });

/**
 * Create or promote an admin user using provided credentials.
 */
const seedAdminUser = async ({ name, email, password }) => {
  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required to seed an admin user.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    existing.name = name || existing.name;
    existing.password = password;
    existing.role = 'admin';
    await existing.save();
    return existing;
  }

  return User.create({
    name: name || 'Eventify Admin',
    email: normalizedEmail,
    password,
    role: 'admin',
  });
};

const runCli = async () => {
  try {
    await connectDB();
    const admin = await seedAdminUser({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    console.log(`Admin account ready: ${admin.email} (role: ${admin.role})`);
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin account:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  runCli();
}

module.exports = {
  seedAdminUser,
};
