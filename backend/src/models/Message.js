// Mongoose model for a contact-form message.
// Every message sent from the portfolio's contact form is stored here, and the
// admin page reads them back through the protected GET /api/messages endpoint.

const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    // Lets the admin mark a message as read from the dashboard.
    isRead: { type: Boolean, default: false },
  },
  {
    // Adds `createdAt` and `updatedAt` timestamps automatically.
    timestamps: true,
  },
);

module.exports = mongoose.model("Message", messageSchema);
