// ─────────────────────────────────────────────────────────────────────────────
// middleware/authMiddleware.js
// Protects private routes by verifying the JWT token sent in the request header.
// If valid, it attaches the logged-in user's info to `req.user` so route handlers
// can know who is making the request without hitting the database again.
// ─────────────────────────────────────────────────────────────────────────────

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  // JWT tokens are sent in the Authorization header as:  Bearer <token>
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    try {
      // Extract the token part (everything after "Bearer ")
      token = req.headers.authorization.split(" ")[1];

      // Verify the token signature using our secret key
      // If the token is expired or tampered with, jwt.verify() throws an error
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch the user from the database using the ID embedded in the token
      // .select("-password") means: return all fields EXCEPT the password hash
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res
          .status(401)
          .json({ message: "User not found — token invalid" });
      }

      // Everything looks good — pass control to the actual route handler
      next();
    } catch (error) {
      console.error("Auth middleware error:", error.message);
      return res
        .status(401)
        .json({ message: "Not authorised — invalid or expired token" });
    }
  }

  // If there was no Authorization header at all
  if (!token) {
    return res
      .status(401)
      .json({ message: "Not authorised — no token provided" });
  }
};

module.exports = { protect };
