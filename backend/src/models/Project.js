// Mongoose model for a portfolio project.
// These documents replace the old hardcoded frontend/src/data/projects.js file
// and are managed from the admin dashboard (create, edit, delete).

const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    // Used in the URL: /projects/<slug>. Generated from the title when omitted.
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: { type: String, trim: true, maxlength: 60, default: "Frontend" },
    year: { type: String, trim: true, maxlength: 10, default: "" },
    status: { type: String, trim: true, maxlength: 40, default: "In progress" },
    summary: { type: String, trim: true, maxlength: 400, default: "" },
    description: { type: String, trim: true, maxlength: 4000, default: "" },
    tech: { type: [String], default: [] },
    features: { type: [String], default: [] },
    // Tailwind gradient classes used for the cover when there is no image.
    gradient: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "from-violet-600 via-indigo-600 to-cyan-500",
    },
    // A path inside /public/images or a full URL. Empty means "no image".
    image: { type: String, trim: true, maxlength: 400, default: "" },
    links: {
      live: { type: String, trim: true, maxlength: 400, default: "" },
      github: { type: String, trim: true, maxlength: 400, default: "" },
    },
    // Controls the display order (lower shows first).
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Project", projectSchema);
