const mongoose = require('mongoose');

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Return API and database connection health status.
 */
const getHealthStatus = (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    status: 'ok',
    service: 'Eventify API',
    database: DB_STATES[readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  getHealthStatus,
};
