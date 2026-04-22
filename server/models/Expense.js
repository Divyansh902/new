// ─────────────────────────────────────────────────────────────────────────────
// models/Expense.js
// Defines the shape of an Expense document stored in MongoDB.
// Each expense is linked to the user who created it via the `user` field.
// ─────────────────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

// List of allowed categories — keeps data consistent across the app
const CATEGORIES = [
  "Food",
  "Travel",
  "Bills",
  "Entertainment",
  "Healthcare",
  "Shopping",
  "Education",
  "Other",
];

const expenseSchema = new mongoose.Schema(
  {
    // Reference to the User who owns this expense
    user: {
      type: mongoose.Schema.Types.ObjectId, // Stores a MongoDB ObjectId
      ref: "User", // Tells Mongoose this ID points to the "User" collection
      required: [true, "User reference is required"],
    },

    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"], // Prevent zero/negative expenses
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: CATEGORIES,
        message: `Category must be one of: ${CATEGORIES.join(", ")}`,
      },
    },

    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now, // Falls back to today if not provided
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [300, "Notes cannot exceed 300 characters"],
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Export categories so they can be reused in routes/frontend
expenseSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model("Expense", expenseSchema);
