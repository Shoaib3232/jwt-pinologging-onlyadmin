// src/middleware/logger.middleware.js
const { v4: uuidv4 } = require('uuid');  // npm install uuid
const { httpLogger } = require('../config/logger');

const requestLogger = (req, res, next) => {
  // Add unique request ID for tracing [citation:3][citation:10]
  req.id = req.headers['x-request-id'] || uuidv4();
  
  // Use pino-http middleware
  httpLogger(req, res, next);
};

module.exports = requestLogger;