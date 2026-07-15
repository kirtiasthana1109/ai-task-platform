const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');

async function start() {
  await connectDB();
  await connectRedis();

  app.listen(env.port, () => {
    console.log(`Backend listening on port ${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
