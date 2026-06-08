const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { getRedis } = require('../config/redis');
const sendEmail = require('../utils/sendEmail');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');

const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 30 * 24 * 60 * 60 * 1000 };

const throwValidation = (req) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error(errors.array()[0].msg);
    error.statusCode = 422;
    throw error;
  }
};

const register = async (req, res) => {
  throwValidation(req);
  const { name, email, password, rollNumber, semester, branch } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: 'An account already exists for this email.' });
  const user = await User.create({ name, email, password, rollNumber, semester, branch });
  const otp = String(crypto.randomInt(100000, 999999));
  const redis = getRedis();
  if (redis) await redis.setex(`otp:${user.email}`, 600, otp);
  if (process.env.EMAIL_HOST) {
    await sendEmail({ to: user.email, subject: 'Your NoteVault verification code', text: `Your NoteVault OTP is ${otp}. It expires in 10 minutes.` });
  }
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshToken = refreshToken;
  await user.save();
  res.cookie('refreshToken', refreshToken, cookieOptions).status(201).json({ user, accessToken, message: 'Account created. Check your email for the OTP.' });
};

const login = async (req, res) => {
  throwValidation(req);
  const user = await User.findOne({ email: req.body.email }).select('+password +refreshToken');
  if (!user || !(await user.matchPassword(req.body.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshToken = refreshToken;
  await user.save();
  res.cookie('refreshToken', refreshToken, cookieOptions).json({ user, accessToken, refreshToken });
};

const refresh = async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) return res.status(401).json({ message: 'Please sign in again.' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== token) return res.status(401).json({ message: 'Refresh token is no longer valid.' });
    res.json({ accessToken: generateAccessToken(user) });
  } catch (error) {
    res.status(401).json({ message: 'Refresh token expired. Please sign in again.' });
  }
};

const logout = async (req, res) => {
  if (req.user) {
    req.user.refreshToken = undefined;
    await req.user.save();
  }
  res.clearCookie('refreshToken').json({ message: 'Signed out successfully.' });
};

const me = async (req, res) => res.json({ user: req.user });

const verifyOtp = async (req, res) => {
  const redis = getRedis();
  const expected = redis ? await redis.get(`otp:${req.body.email}`) : null;
  if (!expected || expected !== req.body.otp) return res.status(400).json({ message: 'That OTP is incorrect or expired.' });
  const user = await User.findOneAndUpdate({ email: req.body.email }, { isVerified: true }, { new: true });
  await redis.del(`otp:${req.body.email}`);
  res.json({ user, message: 'Email verified.' });
};

const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user && process.env.EMAIL_HOST) {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const link = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
    await sendEmail({ to: user.email, subject: 'Reset your NoteVault password', text: `Reset your password here: ${link}` });
  }
  res.json({ message: 'If this email exists, a reset link has been sent.' });
};

const resetPassword = async (req, res) => {
  try {
    const decoded = jwt.verify(req.body.token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('+password');
    if (!user) return res.status(404).json({ message: 'Reset link is no longer valid.' });
    user.password = req.body.password;
    await user.save();
    res.json({ message: 'Password reset successfully.' });
  } catch (error) {
    res.status(400).json({ message: 'Reset link is invalid or expired.' });
  }
};

module.exports = { register, login, refresh, logout, me, verifyOtp, forgotPassword, resetPassword };
