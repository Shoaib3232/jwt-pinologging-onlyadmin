// services/user.service.js
const User = require("../models/user.model");

const userService = {
  async createUser(userData) {
    try {
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      throw error;
    }
  },

  async getAllUsers() {
    try {
      return await User.find().sort({ createdAt: -1 });
    } catch (error) {
      throw error;
    }
  },

  async getUserById(id) {
    try {
      return await User.findById(id);
    } catch (error) {
      throw error;
    }
  },

  async updateUser(id, updateData) {
    try {
      return await User.findByIdAndUpdate(
        id, 
        updateData, 
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw error;
    }
  },

  async deleteUser(id) {
    try {
      return await User.findByIdAndDelete(id);
    } catch (error) {
      throw error;
    }
  }
};

module.exports = userService;