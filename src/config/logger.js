// src/config/logger.js
const pino = require('pino');
const config = require('./config');

// Determine environment
const isDevelopment = config.NODE_ENV === 'development';
const isTest = config.NODE_ENV === 'test';

// Create and configure logger
const logger = pino({
  // Set log level from env, or default based on environment
  level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),
  
  // Add base fields to every log [citation:3]
  base: {
    env: config.NODE_ENV,
    service: 'user-api'
  },
  
  // Disable logging in tests unless explicitly needed
  enabled: !isTest,
  
  // Pretty print in development only
  transport: isDevelopment ? {
    target: 'pino-pretty',
    options: {
      colorize: true,           // Colorful output
      translateTime: 'yyyy-mm-dd HH:MM:ss',  // Human-readable time
      ignore: 'pid,hostname',    // Hide noisy fields
      messageFormat: '{msg} {if context}(context: {context}){end}'  // Custom format
    }
  } : undefined,
  
  // Redact sensitive data [citation:8]
  redact: {
    paths: ['password', 'token', 'authorization', '*.password', '*.token'],
    remove: true
  }
});

// Create child logger for HTTP requests (will be used by middleware)
const httpLogger = require('pino-http')({
  logger,  // Use the same logger instance
  
  // Customize which fields are logged
  serializers: {
    req(req) {
      return {
        method: req.method,
        url: req.url,
        userId: req.user?.id,  // Will be populated by auth middleware
        requestId: req.id
      };
    },
    res(res) {
      return {
        statusCode: res.statusCode
      };
    }
  },
  
  // Don't log health check endpoints (reduce noise)
  autoLogging: {
    ignore: (req) => req.url === '/health'
  }
});

module.exports = { logger, httpLogger };