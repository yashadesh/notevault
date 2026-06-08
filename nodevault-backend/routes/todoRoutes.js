const express = require('express');
const { body } = require('express-validator');
const protect = require('../middleware/protect');
const { getTodos, createTodo, updateTodo, deleteTodo, getStats } = require('../controllers/todoController');

const router = express.Router();
router.use(protect);
router.get('/', getTodos);
router.post('/', [body('title').trim().notEmpty(), body('subjectCode').notEmpty(), body('dueDate').isISO8601()], createTodo);
router.patch('/:id', updateTodo);
router.delete('/:id', deleteTodo);
router.get('/stats', getStats);

module.exports = router;
