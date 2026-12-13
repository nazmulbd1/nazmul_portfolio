// Collects every feature route behind a single /api prefix.
// Adding a new feature later means adding one line here.

const express = require("express");
const messageRoutes = require("./messageRoutes");
const authRoutes = require("./authRoutes");
const contentRoutes = require("./contentRoutes");
const uploadRoutes = require("./uploadRoutes");

const router = express.Router();

// Simple health check so deployments can verify the API is up.
router.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

router.use("/messages", messageRoutes);
router.use("/auth", authRoutes);
router.use("/content", contentRoutes);
router.use("/upload", uploadRoutes);

module.exports = router;
