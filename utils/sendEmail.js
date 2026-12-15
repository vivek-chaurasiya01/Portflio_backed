const nodemailer = require('nodemailer');

/**
 * Create a Nodemailer transporter when SMTP credentials are configured.
 */
function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

/**
 * Escape HTML special characters so user input renders safely in emails.
 */
function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Send an email alert to the portfolio owner whenever someone books a demo.
 */
async function sendDemoBookingEmail(booking) {
  const transporter = createTransporter();
  const recipient = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  if (!transporter || !recipient) {
    return {
      sent: false,
      reason: 'SMTP_USER / SMTP_PASS not configured in .env',
    };
  }

  const subject = `New Demo Booking from ${booking.name}`;

  const text = [
    'New Book Demo Request Received:',
    `Name: ${booking.name}`,
    `Email: ${booking.email}`,
    `Phone: ${booking.phone}`,
    booking.message ? `Message: ${booking.message}` : null,
    `Booking ID: ${booking._id}`,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #059669; color: #ffffff; padding: 16px 20px;">
        <h2 style="margin: 0; font-size: 18px;">New Book Demo Request</h2>
      </div>
      <div style="padding: 20px; color: #111827; font-size: 14px; line-height: 1.6;">
        <p><strong>Name:</strong> ${escapeHtml(booking.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(booking.email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(booking.phone)}</p>
        ${booking.message ? `<p><strong>Message:</strong><br/>${escapeHtml(booking.message)}</p>` : ''}
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
        <p style="font-size: 12px; color: #6b7280;">Booking ID: ${escapeHtml(booking._id)}</p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: `"Vivek Portfolio Demo" <${process.env.SMTP_USER}>`,
      to: recipient,
      replyTo: booking.email,
      subject,
      text,
      html,
    });

    return {
      sent: true,
      messageId: info.messageId,
    };
  } catch (err) {
    console.error(`[MAIL] Failed to send demo booking email: ${err.message}`);
    return {
      sent: false,
      reason: err.message,
    };
  }
}

module.exports = { sendDemoBookingEmail };
