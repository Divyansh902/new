// ─────────────────────────────────────────────────────────────────────────────
// src/App.js
// Root component — sets up React Router and wraps the app in AuthProvider
// so every page has access to the logged-in user's state.
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import "./App.css";

const App = () => {
  return (
    // AuthProvider makes user / login / logout available to the whole tree
    <AuthProvider>
      <Router>
        {/* Navbar is always rendered — it hides its content when no user is logged in */}
        <Navbar />

        <main className="main-content">
          <Routes>
            {/* Public routes — accessible without a token */}
            <Route path="/register" element={<Register />} />
            <Route path="/login"    element={<Login />} />

            {/* Protected route — PrivateRoute redirects to /login if not authenticated */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />

            {/* Default redirect: root → dashboard (PrivateRoute will handle auth) */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Catch-all for unknown URLs */}
            <Route
              path="*"
              element={
                <div className="not-found">
                  <h2>404 — Page Not Found</h2>
                  <a href="/dashboard">Go to Dashboard</a>
                </div>
              }
            />
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
};

export default App;
