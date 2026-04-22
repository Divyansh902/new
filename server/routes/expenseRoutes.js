// ─────────────────────────────────────────────────────────────────────────────
// routes/expenseRoutes.js
// All expense-related API endpoints.
// Every route here is PROTECTED — the `protect` middleware verifies the JWT
// before the route handler runs, so only logged-in users can access them.
//
// POST   /api/expenses          → add a new expense
// GET    /api/expenses          → get all expenses (with optional filters)
// GET    /api/expenses/:id      → get a single expense by its ID
// PUT    /api/expenses/:id      → update an expense
// DELETE /api/expenses/:id      → delete an expense
// GET    /api/expenses/summary  → total amount + per-category breakdown
// ─────────────────────────────────────────────────────────────────────────────

const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");
const { protect } = require("../middleware/authMiddleware");

// Apply the auth middleware to ALL routes in this file
// (no need to add `protect` individually to each route)
router.use(protect);

// ── POST /api/expenses ────────────────────────────────────────────────────────
// Adds a new expense for the logged-in user.
// Body: { title, amount, category, date, notes? }
router.post("/", async (req, res) => {
  try {
    const { title, amount, category, date, notes } = req.body;

    // Basic validation
    if (!title || !amount || !category || !date) {
      return res
        .status(400)
        .json({ message: "Please provide title, amount, category, and date" });
    }

    // Create the expense — attach req.user._id so it's linked to this user
    const expense = await Expense.create({
      user: req.user._id,
      title,
      amount,
      category,
      date,
      notes,
    });

    res.status(201).json(expense);
  } catch (error) {
    console.error("Add expense error:", error.message);
    // Mongoose validation errors (e.g., invalid category) have a specific structure
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    res.status(500).json({ message: "Server error — could not add expense" });
  }
});

// ── GET /api/expenses ─────────────────────────────────────────────────────────
// Returns all expenses for the logged-in user.
// Optional query params: ?category=Food  ?startDate=2024-01-01  ?endDate=2024-12-31
router.get("/", async (req, res) => {
  try {
    // Build a filter object — always filter by the current user
    const filter = { user: req.user._id };

    // If a category query param is provided, add it to the filter
    if (req.query.category) {
      filter.category = req.query.category;
    }

    // If date range params are provided, filter by date
    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
      if (req.query.endDate)   filter.date.$lte = new Date(req.query.endDate);
    }

    // Fetch matching expenses, sorted newest first
    const expenses = await Expense.find(filter).sort({ date: -1 });

    res.json(expenses);
  } catch (error) {
    console.error("Get expenses error:", error.message);
    res
      .status(500)
      .json({ message: "Server error — could not fetch expenses" });
  }
});

// ── GET /api/expenses/summary ─────────────────────────────────────────────────
// Returns the total spent and a per-category breakdown.
// Must be defined BEFORE /:id so Express doesn't treat "summary" as an ID.
router.get("/summary", async (req, res) => {
  try {
    // MongoDB aggregation pipeline — groups expenses and calculates totals
    const result = await Expense.aggregate([
      // Stage 1: Only look at this user's expenses
      { $match: { user: req.user._id } },

      // Stage 2: Group by category, summing the amount for each
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },

      // Stage 3: Sort categories alphabetically
      { $sort: { _id: 1 } },
    ]);

    // Calculate the grand total across all categories
    const grandTotal = result.reduce((sum, item) => sum + item.total, 0);

    res.json({
      grandTotal: parseFloat(grandTotal.toFixed(2)),
      byCategory: result.map((item) => ({
        category: item._id,
        total: parseFloat(item.total.toFixed(2)),
        count: item.count,
      })),
    });
  } catch (error) {
    console.error("Summary error:", error.message);
    res.status(500).json({ message: "Server error — could not fetch summary" });
  }
});

// ── GET /api/expenses/:id ─────────────────────────────────────────────────────
// Returns a single expense by its MongoDB _id.
router.get("/:id", async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user._id, // Ensure the expense belongs to this user
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(expense);
  } catch (error) {
    console.error("Get single expense error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ── PUT /api/expenses/:id ─────────────────────────────────────────────────────
// Updates an existing expense.
// Body: any subset of { title, amount, category, date, notes }
router.put("/:id", async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return res
        .status(404)
        .json({ message: "Expense not found or not authorised" });
    }

    // Merge the incoming fields with the existing document
    const { title, amount, category, date, notes } = req.body;
    if (title    !== undefined) expense.title    = title;
    if (amount   !== undefined) expense.amount   = amount;
    if (category !== undefined) expense.category = category;
    if (date     !== undefined) expense.date     = date;
    if (notes    !== undefined) expense.notes    = notes;

    // save() triggers Mongoose validation and the pre-save hooks
    const updated = await expense.save();
    res.json(updated);
  } catch (error) {
    console.error("Update expense error:", error.message);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    res.status(500).json({ message: "Server error — could not update expense" });
  }
});

// ── DELETE /api/expenses/:id ──────────────────────────────────────────────────
// Permanently deletes an expense.
router.delete("/:id", async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id, // Users can only delete their own expenses
    });

    if (!expense) {
      return res
        .status(404)
        .json({ message: "Expense not found or not authorised" });
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Delete expense error:", error.message);
    res
      .status(500)
      .json({ message: "Server error — could not delete expense" });
  }
});

module.exports = router;
