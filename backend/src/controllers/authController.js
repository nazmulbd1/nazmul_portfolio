// Admin authentication.
//
// The portfolio has a single admin account defined entirely in the environment
// variables (.env), so we do not need a User collection. On a successful login we
// sign a JWT that the frontend stores and sends back with protected requests.

const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");

// POST /api/auth/login
function login(req, res) {
  const { email = "", password = "" } = req.body ?? {};

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  const emailMatches = email.trim().toLowerCase() === env.adminEmail.toLowerCase();
  const passwordMatches = password === env.adminPassword;

  // Same message for both cases so we do not reveal which field was wrong.
  if (!emailMatches || !passwordMatches) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = jwt.sign(
    { role: "admin", email: env.adminEmail, name: env.adminName },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );

  res.json({
    token,
    admin: { name: env.adminName, email: env.adminEmail },
  });
}

// GET /api/auth/me - returns the logged-in admin. The token itself is verified
// by the requireAdmin middleware before this handler runs.
function getMe(req, res) {
  res.json({ admin: { name: env.adminName, email: env.adminEmail } });
}

module.exports = { login, getMe };
