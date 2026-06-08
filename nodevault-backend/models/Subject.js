const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  semester: { type: Number, required: true, index: true },
  code: { type: String, required: true, trim: true, index: true },
  name: { type: String, required: true, trim: true },
  credits: { type: Number, required: true },
  type: { type: String, required: true, enum: ['Lecture', 'Sessional', 'Sessional/Elective'] },
  viewCount: { type: Number, default: 0 },
  notesCount: { type: Number, default: 0 }
}, { timestamps: true });

subjectSchema.index({ name: 'text', code: 'text', type: 'text' });
subjectSchema.index({ code: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('Subject', subjectSchema);
