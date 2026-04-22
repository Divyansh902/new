// ─────────────────────────────────────────────────────────────────────────────
// config/db.js
// Establishes connection to MongoDB using Mongoose.
// Called once when the server starts up.
// ─────────────────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // mongoose.connect returns a promise — await it so we know when it's ready
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If the connection fails, log the error and shut down the process
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1); // Exit with failure code
  }
};

module.exports = connectDB;
