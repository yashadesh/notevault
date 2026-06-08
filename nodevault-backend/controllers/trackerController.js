const Subject = require('../models/Subject');
const { getRedis } = require('../config/redis');

const trendFor = async (code) => {
  const redis = getRedis();
  const values = [];
  for (let i = 0; i < 12; i += 1) {
    const value = redis ? await redis.get(`subject:views:${code}:${i}`) : null;
    values.push(Number(value || Math.max(4, Math.round(Math.random() * 40))));
  }
  return values;
};

const getLiveTracker = async (req, res) => {
  const redis = getRedis();
  let top = [];
  if (redis) top = await redis.zrevrange('subject:views:live', 0, 4, 'WITHSCORES');
  const codes = [];
  for (let i = 0; i < top.length; i += 2) codes.push(top[i]);
  const subjects = await Subject.find(codes.length ? { code: { $in: codes } } : {}).limit(5).lean();
  const rows = await Promise.all(subjects.map(async (subject) => ({
    code: subject.code,
    name: subject.name,
    studentsViewingNow: Math.max(1, Math.round(Number(top[top.indexOf(subject.code) + 1] || subject.credits * 12))),
    trend: await trendFor(subject.code)
  })));
  res.json({ subjects: rows.sort((a, b) => b.studentsViewingNow - a.studentsViewingNow).slice(0, 5) });
};

const getHistory = async (req, res) => {
  res.json({ subjectCode: req.params.subjectCode, trend: await trendFor(req.params.subjectCode) });
};

module.exports = { getLiveTracker, getHistory };
