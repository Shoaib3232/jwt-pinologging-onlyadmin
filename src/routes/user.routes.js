// routes/user.routes.js
const express = require("express");
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Admin only routes
router.get("/", adminMiddleware, userController.getAllUsers);

// User routes with role checks inside controller
router.get("/me", userController.getMyProfile);  // Always accessible
router.get("/:id", userController.getUserById);
router.put("/:id", userController.updateUser);
router.delete("/:id", userController.deleteUser);

module.exports = router;