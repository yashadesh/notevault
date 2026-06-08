const mongoose = require('mongoose');

const chatAnalyticsSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  sessionId: String,
  messageId: { type: String, index: true },
  question: String,
  subjectCode: String,
  intent: String,
  responseTimeMs: Number,
  tokensUsed: { type: Number, default: 0 },
  provider: String,
  feedback: {
    rating: { type: String, enum: ['up', 'down'] },
    comment: String,
    createdAt: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('ChatAnalytics', chatAnalyticsSchema);
