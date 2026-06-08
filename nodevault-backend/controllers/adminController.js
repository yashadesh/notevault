const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const adminEmails = process.env.ADMIN_EMAILS
    .split(',')
    .map(email => email.trim());

  if (
    !adminEmails.includes(email) ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      message: 'Invalid credentials'
    });
  }

  const token = jwt.sign(
    {
      email,
      role: 'admin'
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d'
    }
  );

  res.json({ token });
};