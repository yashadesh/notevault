const { v4: uuidv4 } = require('uuid');
const streamifier = require('streamifier');
const Note = require('../models/Note');
const Subject = require('../models/Subject');
const { cloudinary } = require('../config/cloudinary');
const { getRedis } = require('../config/redis');

const slugify = (value) => String(value || 'General')
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '') || 'general';

const uploadToCloudinary = (file, subjectCode, folderSlug) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream({
    folder: `notevault/notes/${subjectCode}/${folderSlug}`,
    resource_type: 'auto',
    access_mode: 'public'
  }, (error, result) => (error ? reject(error) : resolve(result)));
  streamifier.createReadStream(file.buffer).pipe(stream);
});

const uploadNote = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Please attach a note file.' });
  const folderName = req.body.folderName || `Unit ${req.body.unit}`;
  const folderSlug = slugify(folderName);
  const result = await uploadToCloudinary(req.file, req.body.subjectCode, folderSlug);
  const note = await Note.create({
    noteId: uuidv4(),
    subjectCode: req.body.subjectCode,
    folderName,
    folderSlug,
    title: req.body.title,
    description: req.body.description || '',
    unit: Number(req.body.unit),
    partNumber: Number(req.body.partNumber || 1),
    fileUrl: result.secure_url,
    filePublicId: result.public_id,
    fileType: req.detectedFileType,
    fileSize: req.file.size,
    uploadedBy: req.user._id,
    tags: String(req.body.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean),
    excerpt: String(req.body.description || '').slice(0, 700)
  });
  await Subject.updateOne({ code: req.body.subjectCode }, { $inc: { notesCount: 1 } });
  res.status(201).json({ note, message: 'Note uploaded for approval.' });
};

const getNotes = async (req, res) => {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Number(req.query.limit || 12), 60);
  const filter = { isApproved: true };
  if (req.query.subjectCode) filter.subjectCode = req.query.subjectCode;
  if (req.query.folder) filter.folderSlug = slugify(req.query.folder);
  if (req.query.fileType) filter.fileType = req.query.fileType;
  if (req.query.search) filter.$text = { $search: req.query.search };
  const [notes, total] = await Promise.all([
    Note.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('uploadedBy', 'name'),
    Note.countDocuments(filter)
  ]);
  res.json({ notes, page, total, pages: Math.ceil(total / limit) });
};

const getSubjectFolders = async (req, res) => {
  const subjectCode = req.params.subjectCode;
  const folders = await Note.aggregate([
    { $match: { subjectCode, isApproved: true } },
    {
      $group: {
        _id: '$folderSlug',
        folderName: { $first: '$folderName' },
        documents: { $sum: 1 },
        latestUpload: { $max: '$createdAt' },
        totalDownloads: { $sum: '$downloads' }
      }
    },
    { $sort: { folderName: 1 } }
  ]);
  const totalDocuments = folders.reduce((sum, folder) => sum + folder.documents, 0);
  res.json({ subjectCode, totalDocuments, folders });
};

const getNote = async (req, res) => {
  const note = await Note.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true }).populate('uploadedBy', 'name');
  if (!note || !note.isApproved) return res.status(404).json({ message: 'Note not found.' });
  await Subject.updateOne({ code: note.subjectCode }, { $inc: { viewCount: 1 } });
  const redis = getRedis();
  if (redis) await redis.zincrby('subject:views:live', 1, note.subjectCode);
  res.json({ note });
};

const toggleLike = async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ message: 'Note not found.' });
  const exists = note.likes.some((id) => String(id) === String(req.user._id));
  note.likes = exists ? note.likes.filter((id) => String(id) !== String(req.user._id)) : [...note.likes, req.user._id];
  await note.save();
  res.json({ liked: !exists, likes: note.likes.length });
};

const downloadNote = async (req, res) => {
  const note = await Note.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } }, { new: true });
  if (!note || !note.isApproved) return res.status(404).json({ message: 'Note not found.' });
  const signedUrl = cloudinary.url(note.filePublicId, { sign_url: true, resource_type: 'auto', expires_at: Math.floor(Date.now() / 1000) + 300 });
  res.json({ url: signedUrl, downloads: note.downloads });
};

const deleteNote = async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ message: 'Note not found.' });
  if (String(note.uploadedBy) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'You can only delete your own notes.' });
  await cloudinary.uploader.destroy(note.filePublicId, { resource_type: 'auto' });
  await note.deleteOne();
  res.json({ message: 'Note deleted.' });
};

const approveNote = async (req, res) => {
  const note = await Note.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
  if (!note) return res.status(404).json({ message: 'Note not found.' });
  res.json({ note, message: 'Note approved.' });
};

module.exports = { uploadNote, getNotes, getSubjectFolders, getNote, toggleLike, downloadNote, deleteNote, approveNote };
