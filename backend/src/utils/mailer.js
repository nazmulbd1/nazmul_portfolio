// Email notifications via Nodemailer (Gmail app password).
//
// When someone submits the contact form the admin receives a short email. If the
// mail variables are not configured, or Gmail is temporarily unavailable, we log
// the problem but never fail the API request - storing the message in MongoDB is
// what actually matters.

const nodemailer = require("nodemailer");
const env = require("../config/env");

let transporter = null;

function isMailConfigured() {
  return Boolean(env.mail.user && env.mail.appPassword);
}

// Creates the transporter once and reuses it (Gmail SMTP connection pooling).
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: env.mail.user, pass: env.mail.appPassword },
      // Fail quickly instead of holding a socket for nodemailer's default
      // two-minute connection timeout. Hosts that block outbound SMTP (the
      // Render free tier blocks it) otherwise leave every send hanging.
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return transporter;
}

async function sendMessageNotification(message) {
  if (!isMailConfigured()) {
    console.warn("Email is not configured - skipping new-message notification.");
    return;
  }

  const subject = `New portfolio message from ${message.name}`;
  const text = [
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    "",
    message.message,
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h2 style="margin: 0 0 8px;">New portfolio message</h2>
      <p style="margin: 0 0 4px;"><strong>Name:</strong> ${message.name}</p>
      <p style="margin: 0 0 16px;"><strong>Email:</strong> ${message.email}</p>
      <p style="white-space: pre-wrap; margin: 0;">${message.message}</p>
    </div>
  `;

  try {
    await getTransporter().sendMail({
      from: env.mail.from || env.mail.user,
      to: env.mail.to || env.adminEmail,
      replyTo: message.email,
      subject,
      text,
      html,
    });
  } catch (error) {
    // Never re-throw: a failed email must not break the contact form response.
    console.error("Failed to send notification email:", error.message);
  }
}

module.exports = { sendMessageNotification, isMailConfigured };
