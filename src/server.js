// src/server.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = require('./app');
const config = require('./config/config');
const connectDB = require('./config/db');
const { logger } = require('./config/logger'); // 👈 NEW

// Connect to DB
connectDB().then(() => {
  app.listen(config.PORT, () => {
    // 👈 Use logger instead of console.log
    logger.info({
      port: config.PORT,
      env: config.NODE_ENV
    }, '✅ Server started successfully');
    
    logger.debug('JWT Authentication ready');
    logger.debug('Password hashing with bcrypt ready');
  });
}).catch(err => {
  // 👈 Log fatal errors
  logger.fatal({ err }, 'Failed to connect to database');
  process.exit(1);
});