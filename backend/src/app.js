// Builds and exports the Express application (no network listener, no database
// startup). Keeping the app separate from the listener lets the same code run
// in two places:
//   - index.js      -> a normal long-running server (local dev, Render, ...)
//   - api/index.js  -> a Vercel serverless function
// Both import this file, so routes and middleware stay defined once.

const express = require("express");
const cors = require("cors");

const env = require("./config/env");
const apiRoutes = require("./routes");
const { uploadsDir } = require("./controllers/uploadController");
const { apiLimiter } = require("./middleware/rateLimit");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Hosts like Vercel and Render put the app behind a reverse proxy, so the
// visitor's real IP arrives in the X-Forwarded-For header. Trusting exactly one
// hop lets express-rate-limit read that IP instead of refusing the request.
app.set("trust proxy", 1);

// Only the portfolio frontend is allowed to call this API. CLIENT_URL may list
// several origins (comma-separated), which lets a Vercel preview domain work
// alongside the production domain.
app.use(
  cors({
    origin: env.clientUrls,
    credentials: true,
  }),
);

// Parse JSON request bodies. The limit keeps very large payloads out.
app.use(express.json({ limit: "1mb" }));

// Serve uploaded files (profile photo, resume) as plain static assets, so the
// URLs stored in the database (e.g. http://localhost:5000/uploads/photo.png)
// resolve directly. These are public, like any file inside a frontend /public.
app.use("/uploads", express.static(uploadsDir));

// Health check lives before the rate limiter so uptime monitors (cron-job.org,
// GitHub Actions, Render) can ping it freely on GET or HEAD without ever
// consuming API rate-limit quota.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Everything else under /api passes through the general rate limiter.
app.use("/api", apiLimiter, apiRoutes);

// 404 for unknown routes, then the central error handler.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
