const { getRedis } = require('../config/redis');

const seedTracker = async (subjects) => {
  const redis = getRedis();
  if (!redis) return;
  const exists = await redis.exists('subject:views:live');
  if (exists) return;
  for (const subject of subjects) {
    const base = Math.round(18 + subject.credits * 18 + Math.random() * 20);
    await redis.zincrby('subject:views:live', base, subject.code);
    for (let i = 0; i < 24; i += 1) {
      await redis.setex(`subject:views:${subject.code}:${i}`, 60 * 60 * 25, Math.max(3, Math.round(base * (0.45 + Math.random()))));
    }
  }
};

const decayTrackerScores = async () => {
  const redis = getRedis();
  if (!redis) return;
  const rows = await redis.zrange('subject:views:live', 0, -1, 'WITHSCORES');
  for (let i = 0; i < rows.length; i += 2) {
    await redis.zadd('subject:views:live', Number(rows[i + 1]) * 0.85, rows[i]);
  }
};

module.exports = { seedTracker, decayTrackerScores };
