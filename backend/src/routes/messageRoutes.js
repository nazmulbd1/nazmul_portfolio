// All /api/messages routes.
// Public:  POST /       (the contact form)
// Admin:   everything else is protected by requireAdmin.

const express = require("express");
const {
  createMessage,
  listMessages,
  toggleMessageRead,
  deleteMessage,
} = require("../controllers/messageController");
const { requireAdmin } = require("../middleware/auth");
const { strictLimiter } = require("../middleware/rateLimit");

const router = express.Router();

router.post("/", strictLimiter, createMessage);
router.get("/", requireAdmin, listMessages);
router.patch("/:id/read", requireAdmin, toggleMessageRead);
router.delete("/:id", requireAdmin, deleteMessage);

module.exports = router;
