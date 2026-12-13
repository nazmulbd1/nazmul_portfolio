// Mongoose model for the portfolio owner's profile.
// This is a single (singleton) document: the app always reads and updates the
// first/only record. Replaces the old hardcoded frontend/src/data/profile.js.

const mongoose = require("mongoose");

const socialSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    href: { type: String, required: true, trim: true, maxlength: 400 },
  },
  { _id: false },
);

const highlightSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 80 },
    text: { type: String, required: true, trim: true, maxlength: 300 },
    accent: { type: String, trim: true, maxlength: 200, default: "from-violet-500 to-indigo-500" },
  },
  { _id: false },
);

// Where the circular avatar frame sits on the photo, as percentages of the
// image (50/50 = centre). Applied on the public site with CSS object-position.
const avatarPositionSchema = new mongoose.Schema(
  {
    x: { type: Number, default: 50, min: 0, max: 100 },
    y: { type: Number, default: 50, min: 0, max: 100 },
  },
  { _id: false },
);

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    initials: { type: String, trim: true, maxlength: 6, default: "" },
    role: { type: String, trim: true, maxlength: 120, default: "" },
    tagline: { type: String, trim: true, maxlength: 240, default: "" },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    availability: { type: String, trim: true, maxlength: 160, default: "" },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
    resumeUrl: { type: String, trim: true, maxlength: 400, default: "" },
    // Profile photo: a path inside /public (e.g. /images/profile.png) or a full URL.
    avatar: { type: String, trim: true, maxlength: 400, default: "" },
    avatarPosition: { type: avatarPositionSchema, default: () => ({ x: 50, y: 50 }) },
    socials: { type: [socialSchema], default: [] },
    // About section content.
    aboutParagraphs: { type: [String], default: [] },
    aboutHighlights: { type: [highlightSchema], default: [] },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Profile", profileSchema);
