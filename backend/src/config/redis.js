const { createClient } = require('redis');
const env = require('./env');

const client = createClient({
  socket: {
    host: env.redisHost,
    port: env.redisPort,
    reconnectStrategy: (retries) => Math.min(retries * 200, 5000)
  },
  password: env.redisPassword
});

client.on('error', (err) => console.error('Redis client error:', err.message));
client.on('reconnecting', () => console.warn('Redis reconnecting...'));

async function connectRedis() {
  await client.connect();
  console.log('Redis connected');
}

module.exports = { client, connectRedis };
