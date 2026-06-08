const mongoose = require('mongoose');

const searchLogSchema = new mongoose.Schema({
  query: { type: String, required: true, trim: true },
  type: { type: String, enum: ['notes', 'subjects', 'all'], default: 'all' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resultsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 }
});

module.exports = mongoose.model('SearchLog', searchLogSchema);
