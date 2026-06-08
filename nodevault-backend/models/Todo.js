const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  subjectCode: { type: String, required: true, index: true },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium', index: true },
  dueDate: { type: Date, required: true },
  isCompleted: { type: Boolean, default: false, index: true },
  completedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Todo', todoSchema);
