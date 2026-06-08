const intents = {
  CONCEPT_EXPLANATION: ['what is', 'explain', 'how does', 'define', 'describe'],
  PROBLEM_SOLVING: ['solve', 'calculate', 'find the value', 'prove', 'derive'],
  EXAM_PREP: ['important questions', 'most asked', 'previous year', 'expected topics'],
  LAB_VIVA: ['viva', 'lab questions', 'practical', 'experiment'],
  FORMULA_REQUEST: ['formula', 'equation', 'expression for', 'write the formula'],
  SUMMARIZE_NOTE: ['summarize', 'brief', 'short notes', 'tldr', 'summary'],
  FLASHCARD_REQUEST: ['flashcards', 'quiz me', 'test me', 'make cards'],
  STUDY_PLAN: ['schedule', 'how to study', 'plan', 'timetable', 'routine']
};

const classifyIntent = (message) => {
  const text = String(message || '').toLowerCase();
  for (const [intent, phrases] of Object.entries(intents)) {
    if (phrases.some((phrase) => text.includes(phrase))) return intent;
  }
  return 'GENERAL_DOUBT';
};

module.exports = { classifyIntent };
