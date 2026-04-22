// ─────────────────────────────────────────────────────────────────────────────
// routes/authRoutes.js
// Handles user registration and login.
// POST /api/auth/register  → create a new account
// POST /api/auth/login     → authenticate and return a JWT
// GET  /api/auth/me        → return the currently logged-in user (protected)
// ─────────────────────────────────────────────────────────────────────────────

const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

// ── Helper: generate a signed JWT ────────────────────────────────────────────
// The token embeds the user's _id so we can identify them on future requests.
// It expires after 7 days — after that the user must log in again.
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// ── POST /api/auth/register ───────────────────────────────────────────────────
// Creates a new user account.
// Body: { name, email, password }
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Basic validation — make sure required fields are present
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // Create the user — the pre-save hook in User.js will hash the password
    const user = await User.create({ name, email, password });

    // Respond with the new user's details and a JWT so they're instantly logged in
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Server error — could not register user" });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
// Authenticates an existing user.
// Body: { email, password }
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate that both fields are provided
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    }

    // Find the user by email
    const user = await User.findOne({ email });

    // Use our custom matchPassword() method to compare the entered password
    // with the stored hash — never compare plain passwords!
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Credentials are correct — send back user info + JWT
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error — could not log in" });
  }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
// Returns the currently authenticated user's profile.
// The `protect` middleware runs first to verify the token.
router.get("/me", protect, async (req, res) => {
  // req.user is set by the protect middleware
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
  });
});

module.exports = router;
