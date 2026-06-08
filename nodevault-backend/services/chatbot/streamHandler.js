const sendSse = (res, payload) => {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
};

const streamText = async (res, text, metadata) => {
  const tokens = String(text).match(/\S+\s*/g) || [''];
  for (const token of tokens) {
    sendSse(res, { token, done: false });
    await new Promise((resolve) => setTimeout(resolve, 12));
  }
  sendSse(res, { token: '', done: true, ...metadata });
  res.end();
};

module.exports = { sendSse, streamText };
