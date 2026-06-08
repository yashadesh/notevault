const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.statusCode || err.status || 500;
  if (global.logger) {
    global.logger.error('Request failed', {
      path: req.originalUrl,
      method: req.method,
      status,
      message: err.message
    });
  }
  const message = status >= 500
    ? 'Something went wrong on our side. Please try again in a moment.'
    : err.message;
  return res.status(status).json({ message });
};

module.exports = errorHandler;
