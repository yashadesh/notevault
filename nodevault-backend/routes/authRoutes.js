const express = require('express');
const { body } = require('express-validator');
const { register, login, refresh, logout, me, verifyOtp, forgotPassword, resetPassword } = require('../controllers/authController');
const protect = require('../middleware/protect');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', authLimiter, [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('Use a valid email.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('rollNumber').trim().notEmpty().withMessage('Roll number is required.'),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be valid.'),
  body('branch').trim().notEmpty().withMessage('Branch is required.')
], register);
router.post('/login', authLimiter, [body('email').isEmail(), body('password').notEmpty()], login);
router.post('/refresh', refresh);
router.post('/logout', protect, logout);
router.get('/me', protect, me);
router.post('/verify-otp', authLimiter, verifyOtp);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);

module.exports = router;
