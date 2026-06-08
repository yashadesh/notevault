const { getRedis } = require('../config/redis');
const Subject = require('../models/Subject');

const buildPayload = async () => {
  const redis = getRedis();
  const top = redis ? await redis.zrevrange('subject:views:live', 0, 4, 'WITHSCORES') : [];
  const codes = [];
  for (let i = 0; i < top.length; i += 2) codes.push(top[i]);
  const subjects = await Subject.find(codes.length ? { code: { $in: codes } } : {}).limit(5).lean();
  return subjects.map((subject) => ({
    code: subject.code,
    name: subject.name,
    studentsViewingNow: Math.max(1, Math.round(Number(top[top.indexOf(subject.code) + 1] || subject.credits * 10)))
  }));
};

const registerTrackerSocket = (io) => {
  io.on('connection', async (socket) => {
    socket.emit('tracker:update', await buildPayload());
  });
  setInterval(async () => {
    try {
      io.emit('tracker:update', await buildPayload());
    } catch (error) {
      if (global.logger) global.logger.warn('Tracker socket emit skipped', { message: error.message });
    }
  }, 10000);
};

module.exports = registerTrackerSocket;
