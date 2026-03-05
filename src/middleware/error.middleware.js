// src/middleware/error.middleware.js
const { logger } = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  // Log the error with full context [citation:3]
  logger.error({
    err,
    url: req.originalUrl,
    method: req.method,
    userId: req.user?.id,
    requestId: req.id,
    ip: req.ip
  }, err.message);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      messages: messages
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      error: 'Duplicate Error',
      message: 'Email already exists'
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: 'Token expired'
    });
  }

  // Default error - don't leak internal details
  res.status(500).json({
    success: false,
    error: 'Server Error',
    message: config.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

module.exports = errorHandler;