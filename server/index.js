// ─────────────────────────────────────────────────────────────────────────────
// index.js  (Server Entry Point)
// Creates the Express app, connects to MongoDB, registers all routes,
// and starts listening for incoming HTTP requests.
// ─────────────────────────────────────────────────────────────────────────────

// Load environment variables from the .env file FIRST
// (must happen before any code that reads process.env)
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// ── Initialise Express App ────────────────────────────────────────────────────
const app = express();

// ── Connect to MongoDB ────────────────────────────────────────────────────────
connectDB();

// ── Global Middleware ─────────────────────────────────────────────────────────

// CORS — allows the React frontend (running on a different port/domain) to call our API
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Parse incoming JSON request bodies  (makes req.body available)
app.use(express.json());

// Parse URL-encoded bodies (form submissions)
app.use(express.urlencoded({ extended: false }));

// ── Routes ────────────────────────────────────────────────────────────────────
// All auth endpoints live under /api/auth
app.use("/api/auth", require("./routes/authRoutes"));

// All expense endpoints live under /api/expenses
app.use("/api/expenses", require("./routes/expenseRoutes"));

// Root health-check route — useful for Render's health checks
app.get("/", (req, res) => {
  res.json({ message: "Expense Tracker API is running 🚀" });
});

// ── 404 Handler ───────────────────────────────────────────────────────────────
// Catches any request that didn't match an existing route
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
// Catches errors passed via next(error) from any route
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
