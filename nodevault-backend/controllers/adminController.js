const User = require('../models/User');
const Note = require('../models/Note');
const SearchLog = require('../models/SearchLog');
const ChatAnalytics = require('../models/ChatAnalytics');

const stats = async (req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [totalUsers, notes, downloads, views, newUsersThisWeek, topSearches, topDownloads] = await Promise.all([
    User.countDocuments(),
    Note.countDocuments(),
    Note.aggregate([{ $group: { _id: null, total: { $sum: '$downloads' } } }]),
    Note.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    SearchLog.aggregate([{ $group: { _id: '$query', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }]),
    Note.find().sort({ downloads: -1 }).limit(5).select('title subjectCode downloads')
  ]);
  res.json({ totalUsers, notes, downloads: downloads[0]?.total || 0, views: views[0]?.total || 0, newUsersThisWeek, topSearches, topDownloads });
};

const pendingNotes = async (req, res) => res.json({ notes: await Note.find({ isApproved: false }).sort({ createdAt: -1 }).populate('uploadedBy', 'name email') });

const users = async (req, res) => {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Number(req.query.limit || 20), 100);
  const [items, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments()
  ]);
  res.json({ users: items, page, total, pages: Math.ceil(total / limit) });
};

const chatbotStats = async (req, res) => {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [today, week, month, intents, subjects, feedback] = await Promise.all([
    ChatAnalytics.countDocuments({ createdAt: { $gte: dayAgo } }),
    ChatAnalytics.countDocuments({ createdAt: { $gte: weekAgo } }),
    ChatAnalytics.countDocuments({ createdAt: { $gte: monthAgo } }),
    ChatAnalytics.aggregate([{ $group: { _id: '$intent', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
    ChatAnalytics.aggregate([{ $match: { subjectCode: { $ne: null } } }, { $group: { _id: '$subjectCode', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
    ChatAnalytics.aggregate([{ $match: { 'feedback.rating': { $exists: true } } }, { $group: { _id: '$feedback.rating', count: { $sum: 1 } } }])
  ]);
  res.json({ messages: { today, week, month }, mostCommonIntents: intents, mostAskedSubjects: subjects, feedback, tokenCostEstimate: month * 0.002 });
};

const chatbotFeedback = async (req, res) => res.json({ feedback: await ChatAnalytics.find({ 'feedback.rating': 'down' }).sort({ createdAt: -1 }).limit(100) });

const popularQuestions = async (req, res) => {
  const questions = await ChatAnalytics.aggregate([{ $group: { _id: '$question', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 20 }]);
  res.json({ questions });
};

module.exports = { stats, pendingNotes, users, chatbotStats, chatbotFeedback, popularQuestions };
