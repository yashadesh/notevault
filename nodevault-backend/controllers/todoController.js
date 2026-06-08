const Todo = require('../models/Todo');

const getTodos = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.subject) filter.subjectCode = req.query.subject;
  if (req.query.status === 'completed') filter.isCompleted = true;
  if (req.query.status === 'pending') filter.isCompleted = false;
  const todos = await Todo.find(filter).sort({ isCompleted: 1, dueDate: 1 });
  res.json({ todos });
};

const createTodo = async (req, res) => {
  const todo = await Todo.create({
    user: req.user._id,
    title: req.body.title,
    subjectCode: req.body.subjectCode,
    priority: req.body.priority || 'medium',
    dueDate: req.body.dueDate
  });
  res.status(201).json({ todo });
};

const updateTodo = async (req, res) => {
  const updates = { ...req.body };
  if (Object.prototype.hasOwnProperty.call(updates, 'isCompleted')) updates.completedAt = updates.isCompleted ? new Date() : null;
  const todo = await Todo.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, { new: true, runValidators: true });
  if (!todo) return res.status(404).json({ message: 'Todo not found.' });
  res.json({ todo });
};

const deleteTodo = async (req, res) => {
  const todo = await Todo.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!todo) return res.status(404).json({ message: 'Todo not found.' });
  res.json({ message: 'Todo deleted.' });
};

const getStats = async (req, res) => {
  const now = new Date();
  const [total, completed, overdueCount] = await Promise.all([
    Todo.countDocuments({ user: req.user._id }),
    Todo.countDocuments({ user: req.user._id, isCompleted: true }),
    Todo.countDocuments({ user: req.user._id, isCompleted: false, dueDate: { $lt: now } })
  ]);
  const pending = total - completed;
  res.json({ total, completed, pending, completionRate: total ? Math.round((completed / total) * 100) : 0, overdueCount });
};

module.exports = { getTodos, createTodo, updateTodo, deleteTodo, getStats };
