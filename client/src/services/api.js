// ─────────────────────────────────────────────────────────────────────────────
// src/services/api.js
// Central Axios instance used by the entire frontend.
// The request interceptor automatically attaches the JWT token to every
// outgoing request so we don't have to do it manually in every component.
// ─────────────────────────────────────────────────────────────────────────────

import axios from "axios";

// Base URL for all API calls — /api is proxied to the Express server in dev
// In production this will be the Render backend URL (set via env variable)
const API_BASE_URL = process.env.REACT_APP_API_URL || "/api";

// Create a custom Axios instance with shared config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request Interceptor ───────────────────────────────────────────────────────
// Runs before EVERY request is sent.
// Reads the JWT from localStorage and adds it to the Authorization header.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); // Retrieve stored token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Attach as Bearer token
    }
    return config; // Return the modified config so the request proceeds
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ──────────────────────────────────────────────────────
// Runs after EVERY response is received.
// If the server returns 401 (Unauthorised), the token is invalid/expired —
// clear storage and redirect to login.
api.interceptors.response.use(
  (response) => response, // Pass successful responses straight through
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — log the user out automatically
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login"; // Redirect to login page
    }
    return Promise.reject(error);
  }
);

// ── Auth API Calls ────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login:    (data) => api.post("/auth/login",    data),
  getMe:    ()     => api.get("/auth/me"),
};

// ── Expense API Calls ─────────────────────────────────────────────────────────
export const expenseAPI = {
  // Get all expenses — optional filters: { category, startDate, endDate }
  getAll:   (params) => api.get("/expenses", { params }),
  // Get a summary (total + per-category breakdown)
  getSummary: ()     => api.get("/expenses/summary"),
  // Create a new expense
  create:   (data)   => api.post("/expenses", data),
  // Update an existing expense by id
  update:   (id, data) => api.put(`/expenses/${id}`, data),
  // Delete an expense by id
  delete:   (id)     => api.delete(`/expenses/${id}`),
};

export default api;
