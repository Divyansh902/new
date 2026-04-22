// ─────────────────────────────────────────────────────────────────────────────
// src/index.js
// React entry point — mounts the App component into the root DOM element.
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Find the <div id="root"> in public/index.html and mount React inside it
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  // StrictMode highlights potential problems in development (no effect in production)
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
