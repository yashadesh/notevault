const { v4: uuidv4 } = require('uuid');
const ChatHistory = require('../models/ChatHistory');
const ChatAnalytics = require('../models/ChatAnalytics');
const Note = require('../models/Note');
const { askVaultAI } = require('../services/chatbot/vaultAI');
const { streamText, sendSse } = require('../services/chatbot/streamHandler');
const { clearSession } = require('../services/chatbot/memoryManager');
const { saveFeedback } = require('../services/chatbot/feedbackProcessor');

const message = async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  try {
    const sessionId = req.body.sessionId || req.sessionId || req.user.activeSessionId || uuidv4();
    const result = await askVaultAI({ user: req.user, sessionId, message: req.body.message, subjectCode: req.body.subjectCode });
    await ChatAnalytics.create({
      user: req.user._id,
      sessionId,
      messageId: result.messageId,
      question: req.body.message,
      subjectCode: result.subject?.code,
      intent: result.intent,
      responseTimeMs: result.responseTimeMs,
      tokensUsed: result.tokensUsed,
      provider: result.provider
    });
    await streamText(res, result.text, { messageId: result.messageId, tokensUsed: result.tokensUsed, sessionId });
  } catch (error) {
    sendSse(res, { error: 'VaultAI had trouble answering that. Please try again with a shorter question.', done: true });
    res.end();
  }
};

const history = async (req, res) => {
  const item = await ChatHistory.findOne({ user: req.user._id, sessionId: req.params.sessionId });
  res.json({ messages: item?.messages || [] });
};

const deleteHistory = async (req, res) => {
  await clearSession(req.user._id, req.params.sessionId);
  res.json({ message: 'Chat history cleared.' });
};

const feedback = async (req, res) => res.json({ feedback: await saveFeedback(req.body) });

const suggestions = async (req, res) => {
  const late = new Date().getHours() >= 20;
  const subject = req.query.subjectCode || 'MA24101';
  res.json({ suggestions: [
    `Give me a 20-minute revision plan for ${subject}`,
    `What are the most common mistakes in ${subject}?`,
    late ? 'Make tonight a quick exam-focused checklist' : 'Explain one core concept with an example',
    'Quiz me with five MCQs',
    'Create flashcards for this unit',
    'Summarize the latest uploaded note'
  ] });
};

const summarize = async (req, res) => {
  const note = await Note.findById(req.body.noteId);
  if (!note) return res.status(404).json({ message: 'Note not found.' });
  res.json({ summary: `According to the ${note.subjectCode} Unit ${note.unit} notes uploaded to NoteVault, "${note.title}" focuses on ${note.description || 'the core syllabus ideas for this unit'}. Review definitions, diagrams, formulas, and one solved example before attempting exam questions.` });
};

const flashcards = async (req, res) => {
  const topic = req.body.topic || req.body.subjectCode || 'this subject';
  const cards = Array.from({ length: 10 }, (_, index) => ({ question: `Card ${index + 1}: What is one important idea from ${topic}?`, answer: `Write the definition, one formula or diagram cue, and a short example for ${topic}.` }));
  res.json({ cards });
};

const quiz = async (req, res) => {
  const subject = req.body.subjectCode || 'the selected subject';
  const questions = Array.from({ length: 5 }, (_, index) => ({
    question: `MCQ ${index + 1}: Which revision habit helps most in ${subject}?`,
    options: ['Active recall with examples', 'Only rereading headings', 'Skipping numericals', 'Ignoring diagrams'],
    correctAnswer: 0,
    explanation: 'Active recall forces retrieval and reveals gaps before the exam.'
  }));
  res.json({ questions });
};

module.exports = { message, history, deleteHistory, feedback, suggestions, summarize, flashcards, quiz };
