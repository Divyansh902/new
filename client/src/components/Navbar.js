// ─────────────────────────────────────────────────────────────────────────────
// src/components/Navbar.js
// Top navigation bar shown on all pages after login.
// Displays the app name, the logged-in user's name, and a logout button.
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();             // Clear token + user from context and localStorage
    navigate("/login");   // Redirect to login page
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        {/* Logo / app name */}
        <Link to="/dashboard">💰 Expense Tracker</Link>
      </div>

      <div className="navbar-menu">
        {user && (
          <>
            {/* Show the logged-in user's name */}
            <span className="navbar-user">👤 {user.name}</span>

            {/* Dashboard link */}
            <Link to="/dashboard" className="navbar-link">
              Dashboard
            </Link>

            {/* Logout button */}
            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
