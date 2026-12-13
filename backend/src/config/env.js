// Reads, centralises and validates every environment variable the server needs.
//
// Why this file exists:
// - Every other file imports config from here instead of touching `process.env`
//   directly. That keeps configuration in one predictable place.
// - If a required variable is missing we fail fast with a clear message, instead
//   of crashing later with a confusing error such as "undefined is not a string".

require("dotenv").config();

// Throws when a variable is missing or blank. Used for secrets the app cannot run without.
function required(name) {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

// Returns a trimmed value, or the fallback when the variable is not set.
function optional(name, fallback = "") {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : fallback;
}

const port = Number(optional("PORT", "5000"));

const env = {
  nodeEnv: optional("NODE_ENV", "development"),
  port,
  clientUrl: optional("CLIENT_URL", "http://localhost:3000"),
  // Absolute address of this API. Used to build the full URLs of uploaded
  // files (profile photo, resume) that get stored in the database.
  serverUrl: optional("SERVER_URL", `http://localhost:${port}`),

  // Database
  mongoUri: required("MONGODB_URI"),

  // Admin authentication (a single admin account, no user collection needed)
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: optional("JWT_EXPIRES_IN", "1d"),
  adminName: optional("ADMIN_NAME", "Admin"),
  adminEmail: required("ADMIN_EMAIL"),
  adminPhone: optional("ADMIN_PHONE", ""),
  adminPassword: required("ADMIN_PASSWORD"),

  // Shared secret for the frontend cache-revalidation webhook. Optional, but
  // without it the public site will not refresh instantly after admin edits.
  revalidateSecret: optional("REVALIDATE_SECRET"),

  // Cloudinary storage for admin uploads (profile photo, resume). Optional: when
  // all three values are present, files are uploaded to Cloudinary instead of
  // the local disk. Recommended in production, where the host disk is wiped on
  // every deploy (e.g. Render without a persistent disk).
  cloudinary: {
    cloudName: optional("CLOUDINARY_CLOUD_NAME"),
    apiKey: optional("CLOUDINARY_API_KEY"),
    apiSecret: optional("CLOUDINARY_API_SECRET"),
  },

  // Email notifications (optional - the API still works without them)
  mail: {
    user: optional("MAIL_USER"),
    appPassword: optional("MAIL_APP_PASSWORD"),
    from: optional("MAIL_FROM"),
    to: optional("MAIL_TO"),
  },
};

// CLIENT_URL accepts a single origin or a comma-separated list (for example a
// Vercel production domain plus its preview domains). env.clientUrls feeds CORS
// so every listed frontend is allowed, while env.clientUrl stays the one
// canonical frontend address used by server-to-server calls such as the cache
// revalidation webhook, which needs a single URL.
const parsedClientUrls = env.clientUrl
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

env.clientUrls = parsedClientUrls.length > 0 ? parsedClientUrls : ["http://localhost:3000"];
env.clientUrl = env.clientUrls[0];

env.isProduction = env.nodeEnv === "production";

// True only when Cloudinary is fully configured.
env.cloudinaryEnabled = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret,
);

module.exports = env;
