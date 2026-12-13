// Content endpoints for the portfolio's own data (projects, skills, profile).
//
// Public reads (used by the frontend when rendering pages):
//   GET  /api/content/projects
//   GET  /api/content/skills
//   GET  /api/content/profile
//
// Admin writes (protected by requireAdmin):
//   POST   /api/content/projects      PUT /api/content/projects/:id     DELETE /api/content/projects/:id
//   POST   /api/content/skills        PUT /api/content/skills/:id       DELETE /api/content/skills/:id
//   PUT    /api/content/profile
//
// Every successful write asks the frontend to revalidate its cache so the
// public pages update immediately.

const Project = require("../models/Project");
const SkillGroup = require("../models/SkillGroup");
const Profile = require("../models/Profile");
const ApiError = require("../utils/ApiError");
const slugify = require("../utils/slugify");
const revalidateFrontend = require("../utils/revalidate");

// --- small helpers -------------------------------------------------------

function str(value) {
  return String(value ?? "").trim();
}

function toArray(value) {
  if (Array.isArray(value)) return value.map((item) => str(item)).filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toOrder(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

// Builds initials from a name: "Nazmul Sheikh Nahid" -> "NSN".
function initialsFrom(name) {
  return str(name)
    .split(/\s+/)
    .slice(0, 3)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

// --- validation ----------------------------------------------------------

function parseProjectBody(body) {
  const title = str(body?.title);
  if (!title) throw new ApiError(400, "Title is required.");

  const slug = slugify(body?.slug || title);
  if (!slug) throw new ApiError(400, "A valid slug could not be generated from the title.");

  return {
    slug,
    title,
    category: str(body?.category) || "Frontend",
    year: str(body?.year),
    status: str(body?.status) || "In progress",
    summary: str(body?.summary),
    description: str(body?.description),
    tech: toArray(body?.tech),
    features: toArray(body?.features),
    gradient: str(body?.gradient) || "from-violet-600 via-indigo-600 to-cyan-500",
    image: str(body?.image),
    links: {
      live: str(body?.links?.live),
      github: str(body?.links?.github),
    },
    order: toOrder(body?.order),
  };
}

function parseSkillGroupBody(body) {
  const title = str(body?.title);
  if (!title) throw new ApiError(400, "Title is required.");

  const skills = Array.isArray(body?.skills)
    ? body.skills
        .map((item) => {
          const name = str(item?.name);
          return { name, short: str(item?.short) || name.slice(0, 2) };
        })
        .filter((item) => item.name)
    : [];

  return {
    title,
    description: str(body?.description),
    accent: str(body?.accent) || "from-violet-500 to-indigo-500",
    status: str(body?.status),
    skills,
    order: toOrder(body?.order),
  };
}

// Keeps the avatar framing percentages inside 0-100, defaulting to the centre.
function parseAvatarPosition(value) {
  const x = Number(value?.x);
  const y = Number(value?.y);

  return {
    x: Number.isFinite(x) ? Math.min(Math.max(x, 0), 100) : 50,
    y: Number.isFinite(y) ? Math.min(Math.max(y, 0), 100) : 50,
  };
}

function parseProfileBody(body) {
  const name = str(body?.name);
  if (!name) throw new ApiError(400, "Name is required.");

  const socials = Array.isArray(body?.socials)
    ? body.socials
        .map((item) => ({ label: str(item?.label), href: str(item?.href) }))
        .filter((item) => item.label && item.href)
    : [];

  const aboutHighlights = Array.isArray(body?.aboutHighlights)
    ? body.aboutHighlights
        .map((item) => ({
          title: str(item?.title),
          text: str(item?.text),
          accent: str(item?.accent) || "from-violet-500 to-indigo-500",
        }))
        .filter((item) => item.title && item.text)
    : [];

  return {
    name,
    initials: str(body?.initials) || initialsFrom(name),
    role: str(body?.role),
    tagline: str(body?.tagline),
    description: str(body?.description),
    availability: str(body?.availability),
    email: str(body?.email),
    resumeUrl: str(body?.resumeUrl) || "/resume.pdf",
    avatar: str(body?.avatar),
    avatarPosition: parseAvatarPosition(body?.avatarPosition),
    socials,
    aboutParagraphs: toArray(body?.aboutParagraphs),
    aboutHighlights,
  };
}

// Checks that no *other* project already uses this slug.
async function assertSlugAvailable(slug, id) {
  const query = { slug };
  if (id) query._id = { $ne: id };

  const existing = await Project.findOne(query).select("_id");
  if (existing) throw new ApiError(409, "Another project already uses this slug.");
}

// --- projects ------------------------------------------------------------

async function listProjects(req, res) {
  const projects = await Project.find().sort({ order: 1, createdAt: 1 });
  res.json({ projects });
}

async function createProject(req, res) {
  const data = parseProjectBody(req.body);
  await assertSlugAvailable(data.slug);

  const project = await Project.create(data);
  await revalidateFrontend(["projects"]);

  res.status(201).json({ message: "Project created.", data: project });
}

async function updateProject(req, res) {
  const data = parseProjectBody(req.body);
  await assertSlugAvailable(data.slug, req.params.id);

  const project = await Project.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!project) throw new ApiError(404, "Project not found.");

  await revalidateFrontend(["projects"]);
  res.json({ message: "Project updated.", data: project });
}

async function deleteProject(req, res) {
  const deleted = await Project.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Project not found.");

  await revalidateFrontend(["projects"]);
  res.json({ message: "Project deleted." });
}

// --- skills --------------------------------------------------------------

async function listSkillGroups(req, res) {
  const skillGroups = await SkillGroup.find().sort({ order: 1, createdAt: 1 });
  res.json({ skillGroups });
}

async function createSkillGroup(req, res) {
  const data = parseSkillGroupBody(req.body);
  const group = await SkillGroup.create(data);

  await revalidateFrontend(["skills"]);
  res.status(201).json({ message: "Skill group created.", data: group });
}

async function updateSkillGroup(req, res) {
  const data = parseSkillGroupBody(req.body);
  const group = await SkillGroup.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!group) throw new ApiError(404, "Skill group not found.");

  await revalidateFrontend(["skills"]);
  res.json({ message: "Skill group updated.", data: group });
}

async function deleteSkillGroup(req, res) {
  const deleted = await SkillGroup.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Skill group not found.");

  await revalidateFrontend(["skills"]);
  res.json({ message: "Skill group deleted." });
}

// --- profile (singleton) -------------------------------------------------

async function getProfile(req, res) {
  const profile = await Profile.findOne().sort({ createdAt: 1 });
  res.json({ profile: profile ?? null });
}

async function updateProfile(req, res) {
  const data = parseProfileBody(req.body);

  // The profile is a single document: update the existing one, or create it
  // the first time the admin saves.
  const profile = await Profile.findOneAndUpdate({}, data, {
    new: true,
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true,
    sort: { createdAt: 1 },
  });

  await revalidateFrontend(["profile"]);
  res.json({ message: "Profile updated.", data: profile });
}

module.exports = {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  listSkillGroups,
  createSkillGroup,
  updateSkillGroup,
  deleteSkillGroup,
  getProfile,
  updateProfile,
};
