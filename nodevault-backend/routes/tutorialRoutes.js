const express = require('express');
const { body } = require('express-validator');
const protect = require('../middleware/protect');
const { getTutorials, createTutorial, updateTutorial, deleteTutorial } = require('../controllers/tutorialController');

const router = express.Router();

router.get('/subject/:subjectCode', getTutorials);
router.post('/', protect, [
  body('subjectCode').notEmpty(),
  body('title').trim().notEmpty(),
  body('url').optional().isURL().withMessage('Tutorial link must be a valid URL.')
], createTutorial);
router.patch('/:id', protect, updateTutorial);
router.delete('/:id', protect, deleteTutorial);

module.exports = router;
