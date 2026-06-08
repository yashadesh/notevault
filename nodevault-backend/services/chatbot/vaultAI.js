const { v4: uuidv4 } = require('uuid');
const { buildSystemPrompt } = require('./systemPrompt');
const { classifyIntent } = require('./intentClassifier');
const { detectSubject } = require('./subjectRouter');
const { getRecentMessages, appendMessage } = require('./memoryManager');
const { buildNoteContext, hasExamSoon, intentContext } = require('./contextBuilder');
const { buildProvider } = require('./providerFactory');

const sanitizeInput = (input) => String(input || '').replace(/<[^>]*>/g, '').slice(0, Number(process.env.MAX_INPUT_CHARS || 500)).trim();

const isAcademic = (text) => {
  const allowed = ['study', 'subject', 'exam', 'note', 'formula', 'solve', 'lab', 'viva', 'semester', 'math', 'physics', 'chemistry', 'programming', 'electronics', 'electrical', 'mechanical', 'environment'];
  return allowed.some((word) => text.toLowerCase().includes(word)) || text.length < 120;
};

const askVaultAI = async ({ user, sessionId, message, subjectCode }) => {
  const clean = sanitizeInput(message);
  if (!clean) throw new Error('Please send a question for VaultAI.');
  const messageId = uuidv4();
  const intent = classifyIntent(clean);
  const subject = detectSubject(clean, subjectCode);
  await appendMessage(user._id, sessionId, 'user', clean);
  if (!isAcademic(clean)) {
    return {
      text: 'I can help best with your engineering subjects, notes, labs, and exam prep. Bring me a topic from NoteVault and I will make it easier to study.',
      intent,
      subject,
      messageId,
      tokensUsed: 0,
      provider: 'rule'
    };
  }
  const notes = await buildNoteContext(clean, subject?.code);
  const noteContext = notes.length
    ? notes.map((note) => `According to ${note.subjectCode} Unit ${note.unit} notes "${note.title}": ${(note.excerpt || note.description || '').slice(0, 500)}`).join('\n')
    : "I don't see specific notes on this in NoteVault yet; answer from the syllabus context.";
  const weakTopics = (user.weakTopics || []).sort((a, b) => b.count - a.count).slice(0, 5).map((item) => item.topic);
  const examMode = await hasExamSoon(user._id);
  const system = `${buildSystemPrompt({ weakTopics, examMode })}\n${intentContext(intent, subject)}\nRelevant NoteVault note context:\n${noteContext}`;
  const recent = await getRecentMessages(user._id, sessionId);
  const provider = buildProvider();
  const started = Date.now();
  const result = await provider.complete({ system, messages: recent.map(({ role, content }) => ({ role, content })) });
  const assistantMessage = await appendMessage(user._id, sessionId, 'assistant', result.text, messageId);
  return {
    text: result.text,
    intent,
    subject,
    messageId: assistantMessage.messageId,
    tokensUsed: result.tokensUsed,
    provider: provider.name,
    responseTimeMs: Date.now() - started
  };
};

module.exports = { askVaultAI, sanitizeInput };
