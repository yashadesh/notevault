const Subject = require('../models/Subject');
const Note = require('../models/Note');
const SearchLog = require('../models/SearchLog');

const search = async (req, res) => {
  const q = String(req.query.q || '').trim();
  const type = req.query.type || 'all';
  if (!q) return res.status(400).json({ message: 'Search query is required.' });
  const tasks = [];
  if (type === 'all' || type === 'notes') {
    tasks.push(Note.find({ isApproved: true, $text: { $search: q } }, { score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' }, views: -1 }).limit(20).lean());
  } else tasks.push(Promise.resolve([]));
  if (type === 'all' || type === 'subjects') {
    tasks.push(Subject.find({ $text: { $search: q } }, { score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' }, viewCount: -1 }).limit(20).lean());
  } else tasks.push(Promise.resolve([]));
  const [notes, subjects] = await Promise.all(tasks);
  await SearchLog.create({ query: q, type, user: req.user?._id, resultsCount: notes.length + subjects.length });
  res.json({ query: q, notes, subjects });
};

module.exports = { search };
