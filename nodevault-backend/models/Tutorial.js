const mongoose = require('mongoose');

const tutorialSchema = new mongoose.Schema({
  subjectCode: { type: String, required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, trim: true, maxlength: 600 },
  url: { type: String, trim: true },
  order: { type: Number, default: 1 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPublished: { type: Boolean, default: true, index: true }
}, { timestamps: true });

tutorialSchema.index({ subjectCode: 1, order: 1 });
tutorialSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Tutorial', tutorialSchema);
