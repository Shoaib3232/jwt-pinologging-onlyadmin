// controllers/user.controller.js
const userService = require("../services/user.service");

const userController = {
  // Get all users - ADMIN ONLY
  async getAllUsers(req, res, next) {
    try {
      // Only admin can access this - middleware already checked
      const users = await userService.getAllUsers();
      res.status(200).json({
        success: true,
        count: users.length,
        data: users
      });
    } catch (error) {
      next(error);
    }
  },

  // Get user by ID - WITH ROLE CHECK
  async getUserById(req, res, next) {
    try {
      const userId = req.params.id;
      
      // Check if user is admin OR requesting their own data
      if (req.user.role !== 'admin' && req.user.id !== userId) {
        return res.status(403).json({
          success: false,
          message: "Access denied. You can only view your own profile."
        });
      }

      const user = await userService.getUserById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  // Update user - WITH ROLE CHECK
  async updateUser(req, res, next) {
    try {
      const userId = req.params.id;
      
      // Check if user is admin OR updating their own data
      if (req.user.role !== 'admin' && req.user.id !== userId) {
        return res.status(403).json({
          success: false,
          message: "Access denied. You can only update your own profile."
        });
      }

      // Regular users cannot change their role to admin
      if (req.user.role !== 'admin' && req.body.role) {
        return res.status(403).json({
          success: false,
          message: "Cannot change role"
        });
      }

      const user = await userService.updateUser(userId, req.body);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  // Delete user - WITH ROLE CHECK
  async deleteUser(req, res, next) {
    try {
      const userId = req.params.id;
      
      // Check if user is admin OR deleting their own account
      if (req.user.role !== 'admin' && req.user.id !== userId) {
        return res.status(403).json({
          success: false,
          message: "Access denied. You can only delete your own account."
        });
      }

      const user = await userService.deleteUser(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      res.status(200).json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // Get current user profile (always accessible)
  async getMyProfile(req, res, next) {
    try {
      const user = await userService.getUserById(req.user.id);
      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = userController;