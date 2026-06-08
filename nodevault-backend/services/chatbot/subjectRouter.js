const { subjects } = require('../../utils/seedSubjects');

const detectSubject = (message, explicitCode) => {
  if (explicitCode) return subjects.find((subject) => subject.code === explicitCode) || null;
  const text = String(message || '').toLowerCase();
  return subjects.find((subject) => (
    text.includes(subject.code.toLowerCase()) ||
    text.includes(subject.name.toLowerCase()) ||
    subject.name.toLowerCase().split(/\s+/).filter((word) => word.length > 4).some((word) => text.includes(word))
  )) || null;
};

module.exports = { detectSubject };
