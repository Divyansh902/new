// ─────────────────────────────────────────────────────────────────────────────
// src/pages/Dashboard.js
// The main page shown after login.
// Features:
//   • Summary cards (total spent, number of expenses)
//   • Category filter bar
//   • Add / Edit expense form (shown in a slide-in panel)
//   • Expense list with delete + edit buttons
//   • Pie chart of spending by category (using Recharts)
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback } from "react";
import { expenseAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import ExpenseForm from "../components/ExpenseForm";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

// Colours used for the pie chart slices
const PIE_COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444",
  "#3b82f6", "#ec4899", "#8b5cf6", "#14b8a6",
];

// Category emoji map
const CATEGORY_ICONS = {
  Food: "🍔", Travel: "✈️", Bills: "🧾", Entertainment: "🎬",
  Healthcare: "🏥", Shopping: "🛍️", Education: "📚", Other: "📦",
};

const ALL_CATEGORIES = ["All", "Food", "Travel", "Bills", "Entertainment", "Healthcare", "Shopping", "Education", "Other"];

// Format a number as Indian Rupees
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);

// Format a date string to a human-readable format
const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });

const Dashboard = () => {
  const { user } = useAuth();

  // ── State ───────────────────────────────────────────────────────────────────
  const [expenses,        setExpenses]        = useState([]);
  const [summary,         setSummary]         = useState(null);
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [formLoading,     setFormLoading]     = useState(false);
  const [error,           setError]           = useState("");
  const [successMsg,      setSuccessMsg]      = useState("");
  const [showForm,        setShowForm]        = useState(false);
  const [editingExpense,  setEditingExpense]  = useState(null); // null = adding new
  const [filterCategory,  setFilterCategory]  = useState("All");

  // ── Fetch all expenses from the API ────────────────────────────────────────
  const fetchExpenses = useCallback(async () => {
    setLoadingExpenses(true);
    try {
      // Pass category filter as a query param if one is selected
      const params = filterCategory !== "All" ? { category: filterCategory } : {};
      const [expRes, summaryRes] = await Promise.all([
        expenseAPI.getAll(params),
        expenseAPI.getSummary(),
      ]);
      setExpenses(expRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      setError("Could not load expenses. Please refresh the page.");
    } finally {
      setLoadingExpenses(false);
    }
  }, [filterCategory]);

  // Fetch expenses whenever the category filter changes
  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // ── Show a temporary success message ───────────────────────────────────────
  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000); // Auto-hide after 3 s
  };

  // ── Add a new expense ───────────────────────────────────────────────────────
  const handleAddExpense = async (formData) => {
    setFormLoading(true);
    setError("");
    try {
      await expenseAPI.create(formData);
      showSuccess("Expense added successfully! ✅");
      setShowForm(false);
      fetchExpenses(); // Refresh the list
    } catch (err) {
      setError(err.response?.data?.message || "Could not add expense.");
    } finally {
      setFormLoading(false);
    }
  };

  // ── Update an existing expense ──────────────────────────────────────────────
  const handleUpdateExpense = async (formData) => {
    setFormLoading(true);
    setError("");
    try {
      await expenseAPI.update(editingExpense._id, formData);
      showSuccess("Expense updated successfully! ✅");
      setEditingExpense(null);
      setShowForm(false);
      fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update expense.");
    } finally {
      setFormLoading(false);
    }
  };

  // ── Delete an expense ───────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    try {
      await expenseAPI.delete(id);
      showSuccess("Expense deleted.");
      fetchExpenses();
    } catch (err) {
      setError("Could not delete expense.");
    }
  };

  // ── Open the form for editing ───────────────────────────────────────────────
  const handleEditClick = (expense) => {
    setEditingExpense(expense);
    setShowForm(true);
  };

  // ── Open the form for adding ────────────────────────────────────────────────
  const handleAddClick = () => {
    setEditingExpense(null); // Clear any editing state
    setShowForm(true);
  };

  // ── Close the form ──────────────────────────────────────────────────────────
  const handleCancelForm = () => {
    setShowForm(false);
    setEditingExpense(null);
  };

  return (
    <div className="dashboard">
      {/* ── Page Header ────────────────────────────────────────────────── */}
      <div className="dashboard-header">
        <div>
          <h1>👋 Hello, {user?.name}!</h1>
          <p className="subtitle">Here's your expense summary</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddClick}>
          + Add Expense
        </button>
      </div>

      {/* ── Notifications ──────────────────────────────────────────────── */}
      {error      && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {/* ── Summary Cards ──────────────────────────────────────────────── */}
      {summary && (
        <div className="summary-cards">
          <div className="card summary-card">
            <div className="card-icon">💸</div>
            <div>
              <p className="card-label">Total Spent</p>
              <p className="card-value">{formatCurrency(summary.grandTotal)}</p>
            </div>
          </div>
          <div className="card summary-card">
            <div className="card-icon">📋</div>
            <div>
              <p className="card-label">Total Expenses</p>
              <p className="card-value">{expenses.length}</p>
            </div>
          </div>
          <div className="card summary-card">
            <div className="card-icon">📊</div>
            <div>
              <p className="card-label">Categories Used</p>
              <p className="card-value">{summary.byCategory.length}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Content Grid ───────────────────────────────────────────── */}
      <div className="dashboard-grid">

        {/* ── Left Column: Expense List ─────────────────────────────────── */}
        <div className="expense-section">

          {/* Category Filter Bar */}
          <div className="filter-bar">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-btn ${filterCategory === cat ? "active" : ""}`}
                onClick={() => setFilterCategory(cat)}
              >
                {cat !== "All" && CATEGORY_ICONS[cat]} {cat}
              </button>
            ))}
          </div>

          {/* Add/Edit Form Panel */}
          {showForm && (
            <div className="card form-panel">
              <ExpenseForm
                onSubmit={editingExpense ? handleUpdateExpense : handleAddExpense}
                initialData={editingExpense}
                onCancel={handleCancelForm}
                loading={formLoading}
              />
            </div>
          )}

          {/* Expense List */}
          {loadingExpenses ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading expenses…</p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="empty-state">
              <p>🧾</p>
              <p>No expenses found.</p>
              <button className="btn btn-primary" onClick={handleAddClick}>
                Add your first expense
              </button>
            </div>
          ) : (
            <ul className="expense-list">
              {expenses.map((expense) => (
                <li key={expense._id} className="expense-item card">
                  {/* Category icon + title */}
                  <div className="expense-icon">
                    {CATEGORY_ICONS[expense.category] || "📦"}
                  </div>
                  <div className="expense-info">
                    <span className="expense-title">{expense.title}</span>
                    <span className="expense-meta">
                      <span className="badge">{expense.category}</span>
                      {formatDate(expense.date)}
                    </span>
                    {expense.notes && (
                      <span className="expense-notes">{expense.notes}</span>
                    )}
                  </div>
                  <div className="expense-right">
                    <span className="expense-amount">
                      {formatCurrency(expense.amount)}
                    </span>
                    <div className="expense-actions">
                      {/* Edit button */}
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => handleEditClick(expense)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      {/* Delete button */}
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(expense._id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── Right Column: Chart ───────────────────────────────────────── */}
        {summary && summary.byCategory.length > 0 && (
          <div className="chart-section card">
            <h3 className="chart-title">📊 Spending by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={summary.byCategory}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ category, percent }) =>
                    `${category} (${(percent * 100).toFixed(0)}%)`
                  }
                >
                  {summary.byCategory.map((_, index) => (
                    <Cell
                      key={index}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>

            {/* Category breakdown list below the chart */}
            <div className="category-breakdown">
              {summary.byCategory.map((item, index) => (
                <div key={item.category} className="category-row">
                  <div className="category-dot-label">
                    <span
                      className="dot"
                      style={{ background: PIE_COLORS[index % PIE_COLORS.length] }}
                    />
                    <span>
                      {CATEGORY_ICONS[item.category]} {item.category}
                    </span>
                  </div>
                  <span className="category-total">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
