import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const redis = new Redis(redisUrl, {
  lazyConnect: true,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  }
});

redis.on('error', (err) => {
  console.error('❌ Redis Error:', err);
});

redis.on('connect', () => {
  console.log('✅ Connected to Redis');
});

export const connectRedis = async () => {
  try {
    await redis.connect();
  } catch (err) {
    console.error('Failed to connect to Redis initially. Falling back to DB if needed.', err);
  }
};

export default redis;
