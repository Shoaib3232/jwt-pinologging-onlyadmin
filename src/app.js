// src/app.js
const express = require('express');
const userRoutes = require('./routes/user.routes');
const authRoutes = require('./routes/auth.routes');
const requestLogger = require('./middleware/logger.middleware'); // 👈 NEW
const errorHandler = require('./middleware/error.middleware');
const { logger } = require('./config/logger'); // 👈 NEW

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 👈 Add request logging middleware FIRST
app.use(requestLogger);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Health check (won't be logged due to autoLogging ignore)
app.get('/health', (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});

// 404 handler
app.use("*", (req, res) => {
  // Log 404 errors
  logger.warn({ path: req.originalUrl }, 'Route not found');
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler
app.use(errorHandler);

module.exports = app;