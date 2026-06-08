const express = require('express');
const { getSubjects, getSubject, getSubjectNotes } = require('../controllers/subjectController');

const router = express.Router();
router.get('/', getSubjects);
router.get('/:code', getSubject);
router.get('/:code/notes', getSubjectNotes);

module.exports = router;
