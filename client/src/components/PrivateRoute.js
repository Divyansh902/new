// ─────────────────────────────────────────────────────────────────────────────
// src/components/PrivateRoute.js
// A wrapper component used in the router.
// If the user is not logged in, it redirects them to /login.
// If the user IS logged in, it renders the protected page normally.
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // While checking localStorage / verifying token, show a spinner
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner" />
      </div>
    );
  }

  // If no user is logged in, send them to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // User is authenticated — render the protected page
  return children;
};

export default PrivateRoute;
