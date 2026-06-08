const Tutorial = require('../models/Tutorial');

const getTutorials = async (req, res) => {
  const tutorials = await Tutorial.find({
    subjectCode: req.params.subjectCode,
    isPublished: true
  }).sort({ order: 1, createdAt: -1 }).populate('createdBy', 'name');
  res.json({ tutorials });
};

const createTutorial = async (req, res) => {
  const tutorial = await Tutorial.create({
    subjectCode: req.body.subjectCode,
    title: req.body.title,
    description: req.body.description || '',
    url: req.body.url || '',
    order: Number(req.body.order || 1),
    createdBy: req.user._id,
    isPublished: req.body.isPublished !== false
  });
  res.status(201).json({ tutorial });
};

const updateTutorial = async (req, res) => {
  const tutorial = await Tutorial.findById(req.params.id);
  if (!tutorial) return res.status(404).json({ message: 'Tutorial not found.' });
  if (String(tutorial.createdBy) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You can update only your own tutorials.' });
  }
  Object.assign(tutorial, req.body);
  await tutorial.save();
  res.json({ tutorial });
};

const deleteTutorial = async (req, res) => {
  const tutorial = await Tutorial.findById(req.params.id);
  if (!tutorial) return res.status(404).json({ message: 'Tutorial not found.' });
  if (String(tutorial.createdBy) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You can delete only your own tutorials.' });
  }
  await tutorial.deleteOne();
  res.json({ message: 'Tutorial deleted.' });
};

module.exports = { getTutorials, createTutorial, updateTutorial, deleteTutorial };
