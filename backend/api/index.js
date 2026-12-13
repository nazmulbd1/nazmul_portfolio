// Vercel serverless entry point.
//
// Vercel runs this function for every request that reaches the deployment (see
// vercel.json, which rewrites all paths here). The function connects to MongoDB
// once and then hands the request to the Express app.
//
// Serverless instances are frozen between requests and reused on "warm" starts,
// so the connection promise is cached in module scope: the first request opens
// the connection, later requests reuse it instead of reconnecting every time.

const connectDatabase = require("../src/config/db");
const app = require("../src/app");

let connectionPromise = null;

function ensureDatabase() {
  if (!connectionPromise) {
    connectionPromise = connectDatabase().catch((error) => {
      // A failed attempt must not be cached, otherwise every later request
      // would keep failing even after the database recovers.
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}

module.exports = async (req, res) => {
  try {
    await ensureDatabase();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(500).json({ message: "Database connection failed." });
    return;
  }

  return app(req, res);
};
