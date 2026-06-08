const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {

    const authHeader =
        req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: 'No token'
        });
    }

    const token =
        authHeader.replace('Bearer ', '');

    try {
        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        req.admin = decoded;

        next();

    } catch {
        return res.status(401).json({
            message: 'Invalid token'
        });
    }
};