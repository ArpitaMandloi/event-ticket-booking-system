const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Core middleware
app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure MongoDB is connected on serverless invocations (e.g., Vercel)
if (process.env.VERCEL) {
  app.use(async (req, res, next) => {
    if (req.path === '/api/health') {
      if (process.env.MONGODB_URI) {
        try {
          await connectDB();
        } catch {
          // Allow /api/health to report database disconnected status without crashing
        }
      }
      return next();
    }

    try {
      await connectDB();
      return next();
    } catch (error) {
      return next(error);
    }
  });
}

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

// Centralized 404 and error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
