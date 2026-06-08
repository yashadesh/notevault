const express = require('express');
const { body } = require('express-validator');
const { uploadNote, getNotes, getSubjectFolders, getNote, toggleLike, downloadNote, deleteNote, approveNote } = require('../controllers/noteController');
const protect = require('../middleware/protect');
const isAdmin = require('../middleware/isAdmin');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/upload', protect, upload.single('file'), [
  body('subjectCode').notEmpty(),
  body('title').trim().notEmpty(),
  body('unit').isInt({ min: 1, max: 8 }),
  body('folderName').optional().trim().isLength({ min: 1, max: 80 }),
  body('partNumber').optional().isInt({ min: 1, max: 100 })
], uploadNote);
router.get('/', getNotes);
router.get('/subjects/:subjectCode/folders', getSubjectFolders);
router.get('/:id', getNote);
router.put('/:id/like', protect, toggleLike);
router.get('/:id/download', downloadNote);
router.delete('/:id', protect, deleteNote);
router.patch('/:id/approve', protect, isAdmin, approveNote);

module.exports = router;
