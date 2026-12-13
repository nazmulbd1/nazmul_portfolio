// Server entry point.
//
// Boot order:
//   1. Load and validate environment variables (src/config/env.js).
//   2. Connect to MongoDB.
//   3. Start Express and listen for requests.

const express = require("express");
const cors = require("cors");

const env = require("./src/config/env");
const connectDatabase = require("./src/config/db");
const apiRoutes = require("./src/routes");
const { uploadsDir } = require("./src/controllers/uploadController");
const { apiLimiter } = require("./src/middleware/rateLimit");
const { notFound, errorHandler } = require("./src/middleware/errorHandler");

const app = express();

// Only the portfolio frontend is allowed to call this API (CLIENT_URL).
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);

// Parse JSON request bodies. The limit keeps very large payloads out.
app.use(express.json({ limit: "1mb" }));

// Serve uploaded files (profile photo, resume) as plain static assets, so the
// URLs stored in the database (e.g. http://localhost:5000/uploads/photo.png)
// resolve directly. These are public, like any file inside a frontend /public.
app.use("/uploads", express.static(uploadsDir));

// Everything lives under /api and passes through the general rate limiter.
app.use("/api", apiLimiter, apiRoutes);

// 404 for unknown routes, then the central error handler.
app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await connectDatabase();

    app.listen(env.port, () => {
      console.log(`API running on http://localhost:${env.port}/api`);
      console.log(`Allowed frontend origin: ${env.clientUrl}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
