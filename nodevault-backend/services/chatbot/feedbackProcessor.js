const ChatAnalytics = require('../../models/ChatAnalytics');

const saveFeedback = async ({ messageId, rating, comment }) => {
  return ChatAnalytics.findOneAndUpdate(
    { messageId },
    { feedback: { rating, comment, createdAt: new Date() } },
    { new: true }
  );
};

module.exports = { saveFeedback };
