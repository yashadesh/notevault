const jwt = require('jsonwebtoken');

const generateAccessToken = (user) => jwt.sign({
  id: user._id,
  role: user.role,
  sessionId: user.activeSessionId
}, process.env.JWT_SECRET, { expiresIn: '7d' });

const generateRefreshToken = (user) => jwt.sign({
  id: user._id,
  tokenVersion: String(user.updatedAt?.getTime() || Date.now())
}, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' });

module.exports = { generateAccessToken, generateRefreshToken };
