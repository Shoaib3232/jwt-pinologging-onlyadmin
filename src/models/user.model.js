// models/user.model.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    userId: { 
      type: Number, 
      unique: true 
    },
    name: { 
      type: String, 
      required: [true, "Name is required"],
      trim: true 
    },
    email: { 
      type: String, 
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: { 
      type: String, 
      required: [true, "Password is required"],
      select: false,
    },
    role: {                          // 👈 NEW FIELD
      type: String,
      enum: ["user", "admin"],       // Only these two values allowed
      default: "user"                 // Default to regular user
    },
  },
  { timestamps: true }
);

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);
module.exports = User;