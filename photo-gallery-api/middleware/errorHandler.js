const multer = require('multer');

/**
 * Catches 404s for unmatched routes.
 */
const notFound = (req, res, _next) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

/**
 * Central error handler. Formats Multer errors, Mongoose validation/cast errors,
 * and falls back to a generic 500 for everything else.
 */
const errorHandler = (err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: `Upload error: ${err.message}` });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate field value', field: Object.keys(err.keyValue || {})[0] });
  }

  console.error(err);
  return res.status(err.statusCode || 500).json({ message: err.message || 'Internal server error' });
};

module.exports = { notFound, errorHandler };
