// ─────────────────────────────────────────────────────────────────────────────
// src/context/AuthContext.js
// React Context that holds the currently logged-in user's info and exposes
// login / logout helpers.  Any component can call useAuth() to access them
// without prop-drilling through the component tree.
// ─────────────────────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";

// Create the context object (starts with a default value of null)
const AuthContext = createContext(null);

// ── AuthProvider ──────────────────────────────────────────────────────────────
// Wraps the app in App.js.  Children can consume this context via useAuth().
export const AuthProvider = ({ children }) => {
  // user — the logged-in user object { _id, name, email }  or  null if logged out
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true); // True while we check localStorage

  // ── Restore session on page refresh ────────────────────────────────────────
  // If a token is already in localStorage, try to verify it with the server
  // and restore the user session so they don't get logged out on refresh.
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      authAPI
        .getMe()
        .then((res) => setUser(res.data))
        .catch(() => {
          // Token is invalid/expired — clear storage
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ── login ───────────────────────────────────────────────────────────────────
  // Called after a successful /login API response.
  // Saves the token to localStorage and updates the context state.
  const login = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  // ── logout ──────────────────────────────────────────────────────────────────
  // Clears everything and resets user to null.
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Provide the state and helpers to all child components
  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// ── useAuth ───────────────────────────────────────────────────────────────────
// Custom hook — makes consuming the context clean:
//   const { user, login, logout } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>");
  }
  return context;
};
