const { v4: uuidv4 } = require('uuid');
const { getRedis } = require('../../config/redis');
const ChatHistory = require('../../models/ChatHistory');

const keyFor = (userId, sessionId) => `chat:history:${userId}:${sessionId}`;

const getRecentMessages = async (userId, sessionId) => {
  const redis = getRedis();
  if (!redis) return [];
  const raw = await redis.lrange(keyFor(userId, sessionId), -Number(process.env.MAX_CONTEXT_MESSAGES || 20), -1);
  return raw.map((item) => JSON.parse(item));
};

const appendMessage = async (userId, sessionId, role, content, messageId = uuidv4()) => {
  const message = { role, content, timestamp: new Date().toISOString(), messageId };
  const redis = getRedis();
  if (redis) {
    const key = keyFor(userId, sessionId);
    await redis.rpush(key, JSON.stringify(message));
    await redis.ltrim(key, -Number(process.env.MAX_CONTEXT_MESSAGES || 20), -1);
    await redis.expire(key, 60 * 60 * 2);
  }
  await ChatHistory.findOneAndUpdate(
    { user: userId, sessionId },
    { $push: { messages: message } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return message;
};

const clearSession = async (userId, sessionId) => {
  const redis = getRedis();
  if (redis) await redis.del(keyFor(userId, sessionId));
  await ChatHistory.deleteOne({ user: userId, sessionId });
};

module.exports = { getRecentMessages, appendMessage, clearSession };
