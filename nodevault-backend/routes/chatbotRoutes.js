const express = require('express');
const protect = require('../middleware/protect');
const { chatbotLimiter } = require('../middleware/rateLimiter');
const { message, history, deleteHistory, feedback, suggestions, summarize, flashcards, quiz } = require('../controllers/chatbotController');

const router = express.Router();
router.use(protect);
router.post('/message', chatbotLimiter, message);
router.get('/history/:sessionId', history);
router.delete('/history/:sessionId', deleteHistory);
router.post('/feedback', feedback);
router.get('/suggestions', suggestions);
router.post('/summarize', summarize);
router.post('/flashcards', flashcards);
router.post('/quiz', quiz);

module.exports = router;
