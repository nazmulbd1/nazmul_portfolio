// All /api/content routes.
// Public:  GET  /projects, /skills, /profile
// Admin:   every write is protected by requireAdmin.

const express = require("express");
const {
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
} = require("../controllers/contentController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Public reads
router.get("/projects", listProjects);
router.get("/skills", listSkillGroups);
router.get("/profile", getProfile);

// Admin writes: projects
router.post("/projects", requireAdmin, createProject);
router.put("/projects/:id", requireAdmin, updateProject);
router.delete("/projects/:id", requireAdmin, deleteProject);

// Admin writes: skills
router.post("/skills", requireAdmin, createSkillGroup);
router.put("/skills/:id", requireAdmin, updateSkillGroup);
router.delete("/skills/:id", requireAdmin, deleteSkillGroup);

// Admin write: profile
router.put("/profile", requireAdmin, updateProfile);

module.exports = router;
