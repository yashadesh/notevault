const express = require('express');
const protect = require('../middleware/protect');
const isAdmin = require('../middleware/isAdmin');
const { stats, pendingNotes, users, chatbotStats, chatbotFeedback, popularQuestions } = require('../controllers/adminController');

const router = express.Router();
router.use(protect, isAdmin);
router.get('/stats', stats);
router.get('/notes/pending', pendingNotes);
router.get('/users', users);
router.get('/chatbot/stats', chatbotStats);
router.get('/chatbot/feedback', chatbotFeedback);
router.get('/chatbot/popular-questions', popularQuestions);

module.exports = router;
