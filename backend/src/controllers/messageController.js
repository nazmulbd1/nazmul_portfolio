// Contact message endpoints.
//
// POST   /api/messages        -> public, used by the portfolio contact form
// GET    /api/messages        -> admin only, lists every message
// PATCH  /api/messages/:id/read -> admin only, toggles read/unread
// DELETE /api/messages/:id    -> admin only, deletes a message

const Message = require("../models/Message");
const ApiError = require("../utils/ApiError");
const { sendMessageNotification } = require("../utils/mailer");

// Simple but effective email check (we only need to reject obvious typos).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validates and normalises the incoming contact-form body.
function parseMessageBody(body) {
  const name = (body?.name ?? "").trim();
  const email = (body?.email ?? "").trim();
  const message = (body?.message ?? "").trim();

  if (!name) throw new ApiError(400, "Name is required.");
  if (name.length > 120) throw new ApiError(400, "Name is too long.");
  if (!EMAIL_PATTERN.test(email)) throw new ApiError(400, "A valid email is required.");
  if (!message) throw new ApiError(400, "Message is required.");
  if (message.length > 5000) throw new ApiError(400, "Message is too long.");

  return { name, email, message };
}

// POST /api/messages  (public)
async function createMessage(req, res) {
  const data = parseMessageBody(req.body);
  const savedMessage = await Message.create(data);

  // Notify the admin in the background, without making the visitor wait: the
  // message is already stored, and sending mail can take seconds - or, when the
  // host blocks outbound SMTP (the Render free tier does), the full connection
  // timeout. sendMessageNotification never throws, so a mail failure is logged
  // and nothing else is affected.
  void sendMessageNotification(savedMessage);

  res.status(201).json({
    message: "Message sent successfully.",
    data: savedMessage,
  });
}

// GET /api/messages  (admin)
async function listMessages(req, res) {
  // Newest first.
  const messages = await Message.find().sort({ createdAt: -1 });
  res.json({ messages });
}

// PATCH /api/messages/:id/read  (admin)
async function toggleMessageRead(req, res) {
  const found = await Message.findById(req.params.id);
  if (!found) throw new ApiError(404, "Message not found.");

  found.isRead = !found.isRead;
  await found.save();

  res.json({ message: "Message updated.", data: found });
}

// DELETE /api/messages/:id  (admin)
async function deleteMessage(req, res) {
  const deleted = await Message.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Message not found.");

  res.json({ message: "Message deleted." });
}

module.exports = {
  createMessage,
  listMessages,
  toggleMessageRead,
  deleteMessage,
};
