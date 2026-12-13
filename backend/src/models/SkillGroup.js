// Mongoose model for a group of skills (for example "Frontend" or "Backend").
// Replaces the old hardcoded frontend/src/data/skills.js file.

const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // Two or three letters shown inside the coloured square, e.g. "Js".
    short: { type: String, required: true, trim: true, maxlength: 4 },
  },
  { _id: false },
);

const skillGroupSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    // Tailwind gradient classes used for the skill badges.
    accent: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "from-violet-500 to-indigo-500",
    },
    // Optional badge such as "Learning". Empty means no badge.
    status: { type: String, trim: true, maxlength: 40, default: "" },
    skills: { type: [skillSchema], default: [] },
    // Controls the display order (lower shows first).
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SkillGroup", skillGroupSchema);
