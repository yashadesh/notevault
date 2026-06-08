const rateLimit = require('express-rate-limit');
const { getRedis } = require('../config/redis');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Please pause for a few minutes.' }
});

const chatbotLimiter = async (req, res, next) => {
  const redis = getRedis();
  if (!redis || !req.user) return next();
  const key = `chat:limit:${req.user._id}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 60 * 60);
  if (count > Number(process.env.CHATBOT_RATE_LIMIT || 30)) {
    return res.status(429).json({ message: 'VaultAI needs a short breather. Your hourly message limit has been reached.' });
  }
  return next();
};

module.exports = { authLimiter, chatbotLimiter };
