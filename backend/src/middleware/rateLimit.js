// Rate limiting keeps the public API safe from spam and brute-force attempts.
//
// - apiLimiter:    a generous ceiling applied to the whole /api surface.
// - strictLimiter: a tight ceiling for the two endpoints an attacker would target
//                  (the public contact form and the admin login).

const { rateLimit } = require("express-rate-limit");

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later." },
});

module.exports = { apiLimiter, strictLimiter };
