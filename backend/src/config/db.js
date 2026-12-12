const mongoose = require('mongoose');
const env = require('./env');

let cachedPromise = null;

/**
 * Connect to MongoDB using Mongoose with connection caching for serverless environments.
 *
 * @param {string} [uri] - Optional MongoDB connection string override.
 * @returns {Promise<typeof mongoose>} Mongoose connection instance.
 */
const connectDB = async (uri = env.mongodbUri) => {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(uri).catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }

  await cachedPromise;
  return mongoose;
};

/**
 * Gracefully close the active Mongoose connection.
 */
const disconnectDB = async () => {
  cachedPromise = null;
  await mongoose.connection.close();
};

module.exports = {
  connectDB,
  disconnectDB,
};
