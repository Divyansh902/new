// ─────────────────────────────────────────────────────────────────────────────
// src/pages/Register.js
// Registration form — collects name, email, and password.
// On success, saves the JWT and redirects to the dashboard.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  // ── Local form state ────────────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error,   setError]   = useState(""); // Error message to show the user
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();   // Pull login helper from global context
  const navigate  = useNavigate();

  // ── Handle input changes ────────────────────────────────────────────────────
  // One handler for all fields — uses the input's `name` attribute as the key
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(""); // Clear any previous error when user starts typing
  };

  // ── Handle form submission ──────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default browser form submission (page reload)

    // Client-side validation before hitting the server
    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }
    if (formData.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    setLoading(true);
    setError("");

    try {
      const res = await authAPI.register({
        name:     formData.name,
        email:    formData.email,
        password: formData.password,
      });

      // Server returns { _id, name, email, token }
      login(
        { _id: res.data._id, name: res.data.name, email: res.data.email },
        res.data.token
      );

      navigate("/dashboard"); // Go straight to dashboard after registration
    } catch (err) {
      // Display the error message returned by the server
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Header */}
        <div className="auth-header">
          <h1>💰</h1>
          <h2>Create Account</h2>
          <p>Start tracking your expenses today</p>
        </div>

        {/* Error banner */}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Registration form */}
        <form onSubmit={handleSubmit} className="auth-form">
          {/* Name field */}
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              autoComplete="name"
            />
          </div>

          {/* Email field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          {/* Password field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Min. 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
          </div>

          {/* Confirm password field */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Repeat your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
          </div>

          {/* Submit button */}
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        {/* Link to login */}
        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
