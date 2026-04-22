// ─────────────────────────────────────────────────────────────────────────────
// models/User.js
// Defines the shape of a User document stored in MongoDB.
// Passwords are hashed with bcrypt BEFORE saving so we never store plain text.
// ─────────────────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the schema (blueprint) for a User document
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"], // Custom error message
      trim: true, // Removes leading/trailing whitespace
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // No two users can share the same email
      lowercase: true, // Normalise to lowercase before saving
      trim: true,
      match: [/\S+@\S+\.\S+/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` timestamp fields
    timestamps: true,
  }
);

// ── Pre-save Hook ─────────────────────────────────────────────────────────────
// Runs automatically BEFORE every .save() call.
// Only re-hashes the password if it was actually changed (avoids double-hashing).
userSchema.pre("save", async function (next) {
  // "this" refers to the document being saved
  if (!this.isModified("password")) return next(); // Skip if password unchanged

  // Generate a salt (random string) with cost factor 12
  const salt = await bcrypt.genSalt(12);

  // Hash the plain-text password + salt and store the result
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance Method ───────────────────────────────────────────────────────────
// Lets us call  user.matchPassword("plain123")  to verify login attempts.
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Export the model so routes can use it
module.exports = mongoose.model("User", userSchema);
