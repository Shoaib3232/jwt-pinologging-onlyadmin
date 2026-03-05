// services/auth.service.js
const User = require("../models/user.model");
const Counter = require("../models/counter.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const config = require("../config/config");
const { logger } = require("../config/logger"); // 👈 Import logger

const authService = {
  // ===========================================
  // REGISTER FUNCTION
  // ===========================================
  async register(userData) {
    try {
      const { name, email, password } = userData;

      logger.debug({ email }, "🔍 Starting registration process");

      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        logger.warn({ email }, "❌ Registration failed - email already exists");
        throw new Error("User already exists with this email");
      }

      logger.debug({ email }, "✅ Email available, proceeding...");

      // Generate userId
      const counter = await Counter.findOneAndUpdate(
        { name: "userId" },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      logger.debug({ userId: counter.seq }, "🔢 Generated userId");

      // Hash password
      logger.debug("🔐 Hashing password...");
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      logger.debug("✅ Password hashed successfully");

      // Create user (default role is 'user' from schema)
      const user = await User.create({
        userId: counter.seq,
        name,
        email,
        password: hashedPassword,
        // role will default to "user" from schema
      });

      logger.debug({ userId: user.userId, role: user.role }, "👤 User created in database");

      // Generate JWT token with role
      const token = jwt.sign(
        { 
          id: user._id,
          role: user.role  // 👈 Include role in token
        },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRE }
      );
      logger.debug({ userId: user.userId }, "🔑 JWT token generated");

      logger.info({ 
        userId: user.userId, 
        email: user.email,
        role: user.role 
      }, "✅ User registered successfully");

      return {
        user: {
          id: user._id,
          userId: user.userId,
          name: user.name,
          email: user.email,
          role: user.role  // 👈 Include role in response
        },
        token,
      };
    } catch (error) {
      logger.error({ 
        err: error,
        email: userData?.email 
      }, "❌ Registration failed");
      throw error;
    }
  },

  // ===========================================
  // LOGIN FUNCTION
  // ===========================================
  async login(email, password) {
    try {
      logger.debug({ email }, "🔍 Starting login process");
      
      // Find user with password
      const user = await User.findOne({ email }).select("+password");
      
      if (!user) {
        logger.warn({ email }, "❌ Login failed - user not found");
        throw new Error("Invalid credentials");
      }

      logger.debug({ 
        userId: user.userId,
        role: user.role 
      }, "✅ User found");

      // Compare password
      logger.debug("🔐 Comparing passwords...");
      const isMatch = await user.comparePassword(password);
      
      if (!isMatch) {
        logger.warn({ email }, "❌ Login failed - password mismatch");
        throw new Error("Invalid credentials");
      }

      logger.debug("✅ Password match successful");

      // Generate JWT token with role
      const token = jwt.sign(
        { 
          id: user._id,
          role: user.role  // 👈 Include role in token
        },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRE }
      );
      
      logger.debug({ userId: user.userId }, "🔑 JWT token generated");

      logger.info({ 
        userId: user.userId, 
        email: user.email,
        role: user.role 
      }, "✅ Login successful");

      return {
        user: {
          id: user._id,
          userId: user.userId,
          name: user.name,
          email: user.email,
          role: user.role  // 👈 Include role in response
        },
        token,
      };
    } catch (error) {
      logger.error({ 
        err: error,
        email 
      }, "❌ Login error");
      throw error;
    }
  },
};

module.exports = authService;