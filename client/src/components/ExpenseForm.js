// ─────────────────────────────────────────────────────────────────────────────
// src/components/ExpenseForm.js
// Reusable form for both ADDING and EDITING an expense.
// Props:
//   onSubmit(formData)  — called when the form is submitted
//   initialData         — pre-fill form when editing (optional)
//   onCancel()          — called when the user clicks Cancel
//   loading             — disables the submit button while the API call runs
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect } from "react";

// Allowed categories — mirrors the backend Expense model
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

// Category emoji map — purely cosmetic
const CATEGORY_ICONS = {
  Food:          "🍔",
  Travel:        "✈️",
  Bills:         "🧾",
  Entertainment: "🎬",
  Healthcare:    "🏥",
  Shopping:      "🛍️",
  Education:     "📚",
  Other:         "📦",
};

// Default empty form state used when adding a new expense
const EMPTY_FORM = {
  title:    "",
  amount:   "",
  category: "Food",
  date:     new Date().toISOString().split("T")[0], // Today's date in YYYY-MM-DD
  notes:    "",
};

const ExpenseForm = ({ onSubmit, initialData = null, onCancel, loading }) => {
  // Pre-fill form with initialData if editing, otherwise use the empty template
  const [formData, setFormData] = useState(
    initialData
      ? {
          title:    initialData.title,
          amount:   initialData.amount,
          category: initialData.category,
          // Convert ISO date string to YYYY-MM-DD for the date input
          date:     initialData.date
            ? new Date(initialData.date).toISOString().split("T")[0]
            : EMPTY_FORM.date,
          notes:    initialData.notes || "",
        }
      : EMPTY_FORM
  );

  const [errors, setErrors] = useState({});

  // If the parent passes new initialData (e.g., user selects a different expense
  // to edit), reset the form with the new data
  useEffect(() => {
    if (initialData) {
      setFormData({
        title:    initialData.title,
        amount:   initialData.amount,
        category: initialData.category,
        date:     initialData.date
          ? new Date(initialData.date).toISOString().split("T")[0]
          : EMPTY_FORM.date,
        notes:    initialData.notes || "",
      });
    }
  }, [initialData]);

  // ── Handle changes ──────────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear the error for this field as soon as the user corrects it
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ── Client-side validation ──────────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim())           newErrors.title    = "Title is required";
    if (!formData.amount || formData.amount <= 0) newErrors.amount = "Enter a valid amount";
    if (!formData.date)                   newErrors.date     = "Date is required";
    return newErrors;
  };

  // ── Handle submission ───────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors); // Show errors under the relevant inputs
      return;
    }

    // Pass validated data up to the parent (Dashboard)
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount), // Make sure amount is a number
    });
  };

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      <h3 className="form-title">
        {initialData ? "✏️ Edit Expense" : "➕ Add New Expense"}
      </h3>

      {/* Title */}
      <div className="form-group">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          placeholder="e.g. Grocery shopping"
          value={formData.title}
          onChange={handleChange}
          className={errors.title ? "input-error" : ""}
        />
        {errors.title && <span className="error-text">{errors.title}</span>}
      </div>

      {/* Amount */}
      <div className="form-group">
        <label htmlFor="amount">Amount (₹)</label>
        <input
          id="amount"
          name="amount"
          type="number"
          placeholder="0.00"
          min="0.01"
          step="0.01"
          value={formData.amount}
          onChange={handleChange}
          className={errors.amount ? "input-error" : ""}
        />
        {errors.amount && <span className="error-text">{errors.amount}</span>}
      </div>

      {/* Category */}
      <div className="form-group">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          name="category"
          value={formData.category}
          onChange={handleChange}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_ICONS[cat]} {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Date */}
      <div className="form-group">
        <label htmlFor="date">Date</label>
        <input
          id="date"
          name="date"
          type="date"
          value={formData.date}
          onChange={handleChange}
          className={errors.date ? "input-error" : ""}
        />
        {errors.date && <span className="error-text">{errors.date}</span>}
      </div>

      {/* Notes (optional) */}
      <div className="form-group">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea
          id="notes"
          name="notes"
          placeholder="Any additional details…"
          value={formData.notes}
          onChange={handleChange}
          rows={2}
        />
      </div>

      {/* Action buttons */}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Saving…" : initialData ? "Update" : "Add Expense"}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ExpenseForm;
