const Note = require('../../models/Note');
const Todo = require('../../models/Todo');
const { formulaSheets, labPatterns } = require('./systemPrompt');

const buildNoteContext = async (question, subjectCode) => {
  const search = String(question || '').trim();
  if (!search) return [];
  const query = {
    isApproved: true,
    $text: { $search: search }
  };
  if (subjectCode) query.subjectCode = subjectCode;
  return Note.find(query, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' }, views: -1 })
    .limit(3)
    .lean();
};

const hasExamSoon = async (userId) => {
  const now = new Date();
  const threeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const todo = await Todo.findOne({ user: userId, dueDate: { $gte: now, $lte: threeDays }, isCompleted: false });
  return Boolean(todo);
};

const intentContext = (intent, subject) => {
  const subjectName = subject?.name || '';
  if (intent === 'LAB_VIVA') return `Inject lab viva support: ${labPatterns.join(' ')}`;
  if (intent === 'FORMULA_REQUEST') return `Inject formula sheet: ${formulaSheets[subjectName] || 'Use the syllabus formula patterns for the detected subject.'}`;
  if (intent === 'EXAM_PREP') return 'Inject exam prep: list likely question types, high-yield topics, revision order, and common mistakes.';
  if (intent === 'PROBLEM_SOLVING') return 'Show a full step-by-step solution, define variables, keep units visible, and verify the final answer.';
  return '';
};

module.exports = { buildNoteContext, hasExamSoon, intentContext };
