const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  noteId: { type: String, required: true, unique: true },
  subjectCode: { type: String, required: true, index: true },
  folderName: { type: String, required: true, trim: true, default: 'General' },
  folderSlug: { type: String, required: true, trim: true, default: 'general', index: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, trim: true, maxlength: 1200 },
  unit: { type: Number, required: true, min: 1, max: 8 },
  partNumber: { type: Number, required: true, min: 1, default: 1 },
  fileUrl: { type: String, required: true },
  filePublicId: { type: String, required: true },
  fileType: { type: String, required: true, enum: ['pdf', 'jpg', 'png', 'docx'] },
  fileSize: { type: Number, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  downloads: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  tags: [{ type: String, trim: true }],
  excerpt: { type: String, default: '' },
  isApproved: { type: Boolean, default: false, index: true }
}, { timestamps: true });

noteSchema.index({ title: 'text', description: 'text', tags: 'text', excerpt: 'text' });
noteSchema.index({ subjectCode: 1, isApproved: 1 });
noteSchema.index({ subjectCode: 1, folderSlug: 1, partNumber: 1 });

module.exports = mongoose.model('Note', noteSchema);
