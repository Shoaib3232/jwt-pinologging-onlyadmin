const dotenv = require("dotenv");
dotenv.config();

module.exports = {
  PORT: process.env.PORT || 3000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,       // 👈 Add this (Day 1)
  JWT_EXPIRE: process.env.JWT_EXPIRE || "7d", // 👈 Add this (Day 1)
  NODE_ENV: process.env.NODE_ENV || "development",
};