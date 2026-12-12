const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connect to MongoDB using Mongoose and the configured MONGODB_URI environment variable.
 *
 * @param {string} [uri] - Optional MongoDB connection string override.
 * @returns {Promise<typeof mongoose>} Mongoose connection instance.
 */
const connectDB = async (uri = env.mongodbUri) => {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured');
  }

  const conn = await mongoose.connect(uri);
  return conn;
};

/**
 * Gracefully close the active Mongoose connection.
 */
const disconnectDB = async () => {
  await mongoose.connection.close();
};

module.exports = {
  connectDB,
  disconnectDB,
};
