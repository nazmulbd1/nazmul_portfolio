// Admin authentication routes.
//   POST /api/auth/login -> exchange email + password for a JWT
//   GET  /api/auth/me    -> confirm a stored token is still valid

const express = require("express");
const { login, getMe } = require("../controllers/authController");
const { requireAdmin } = require("../middleware/auth");
const { strictLimiter } = require("../middleware/rateLimit");

const router = express.Router();

router.post("/login", strictLimiter, login);
router.get("/me", requireAdmin, getMe);

module.exports = router;
