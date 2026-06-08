const Subject = require('../models/Subject');
const Note = require('../models/Note');

const getSubjects = async (req, res) => {
  const query = {};
  if (req.query.semester) query.semester = Number(req.query.semester);
  if (req.query.type) query.type = req.query.type;
  if (req.query.search) query.$text = { $search: req.query.search };
  const subjects = await Subject.find(query).sort({ semester: 1, name: 1 }).lean();
  const counts = await Note.aggregate([
    { $match: { isApproved: true } },
    { $group: { _id: '$subjectCode', notesCount: { $sum: 1 } } }
  ]);
  const countMap = new Map(counts.map((item) => [item._id, item.notesCount]));
  res.json({ subjects: subjects.map((subject) => ({ ...subject, notesCount: countMap.get(subject.code) || 0 })) });
};

const getSubject = async (req, res) => {
  const subject = await Subject.findOne({ code: req.params.code }).lean();
  if (!subject) return res.status(404).json({ message: 'Subject not found.' });
  const notesCount = await Note.countDocuments({ subjectCode: req.params.code, isApproved: true });
  res.json({ subject: { ...subject, notesCount } });
};

const getSubjectNotes = async (req, res) => {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Number(req.query.limit || 10), 50);
  const filter = { subjectCode: req.params.code, isApproved: true };
  if (req.query.folder) {
    filter.folderSlug = String(req.query.folder).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general';
  }
  const [notes, total] = await Promise.all([
    Note.find(filter).sort({ folderName: 1, partNumber: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('uploadedBy', 'name'),
    Note.countDocuments(filter)
  ]);
  res.json({ notes, page, total, pages: Math.ceil(total / limit) });
};

module.exports = { getSubjects, getSubject, getSubjectNotes };
