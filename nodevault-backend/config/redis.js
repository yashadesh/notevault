const Redis = require('ioredis');

let redis;

const connectRedis = () => {
  if (!process.env.REDIS_URL) {
    throw new Error('REDIS_URL is required');
  }
  redis = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true
  });
  redis.on('error', (error) => {
    if (global.logger) global.logger.error('Redis error', { message: error.message });
  });
  return redis;
};

const getRedis = () => redis;

module.exports = { connectRedis, getRedis };
