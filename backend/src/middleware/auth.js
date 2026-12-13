// Authentication guard for the admin-only endpoints.
//
// There is a single admin account, so "authentication" simply means: does the
// request carry a valid JWT that we signed at login time?

const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new ApiError(401, "Authentication required"));
  }

  try {
    // Throws when the token is expired or the signature does not match.
    req.admin = jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return next(new ApiError(401, "Invalid or expired token"));
  }
}

module.exports = { requireAdmin };
