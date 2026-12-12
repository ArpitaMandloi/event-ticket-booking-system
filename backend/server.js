const app = require('./src/app');
const env = require('./src/config/env');
const { connectDB, disconnectDB } = require('./src/config/db');

const startServer = async () => {
  try {
    await connectDB();
    console.log('MongoDB connected successfully');

    const server = app.listen(env.port, () => {
      console.log(`Eventify API server running on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async () => {
      await disconnectDB();
      server.close(() => process.exit(0));
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start backend server:', error.message);
    process.exit(1);
  }
};

if (!process.env.VERCEL && require.main === module) {
  startServer();
}

module.exports = app;
