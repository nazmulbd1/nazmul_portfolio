// Admin-only file uploads (profile photo, resume).
//
// POST /api/upload?type=image|resume      (multipart/form-data, field "file")

const express = require("express");
const { requireAdmin } = require("../middleware/auth");
const { uploadFile } = require("../controllers/uploadController");

const router = express.Router();

router.post("/", requireAdmin, ...uploadFile);

module.exports = router;
