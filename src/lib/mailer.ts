import nodemailer from "nodemailer";

/**
 * Outgoing mail for website accounts. Course registration, payment and LMS access emails
 * are sent by the LMS backend.
 *
 * Any SMTP server (e.g. Hostinger: smtp.hostinger.com, port 465):
 *   SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, EMAIL_FROM
 * or Gmail with an app password: GMAIL_USER, GMAIL_APP_PASSWORD
 */
const smtpPort = Number(process.env.SMTP_PORT || 465);
const senderAddress = process.env.SMTP_USER || process.env.GMAIL_USER || "";

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : smtpPort === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
    });

const FROM = process.env.EMAIL_FROM || `"CITECH Learning Hub" <${senderAddress}>`;

export async function sendWelcomeEmail(user: {
  name?: string | null;
  email: string;
}) {
  const info = await transporter.sendMail({
    from: FROM,
    to: user.email,
    subject: "Welcome to CITECH Learning Hub!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome${user.name ? `, ${user.name}` : ""}!</h2>
        <p>Thank you for creating a student account with CITECH Learning Hub.</p>
        <p>You now have access to your student dashboard, where you can:</p>
        <ul>
          <li>Browse all our courses and workshops</li>
          <li>Watch <strong>3 free preview videos</strong> for each course before enrolling</li>
          <li>Register and pay securely once you're ready to start</li>
        </ul>
        <p style="margin-top: 24px;">
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || "https://www.citechlearninghub.com"}/dashboard"
             style="display: inline-block; background: #16a34a; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
            Go to My Dashboard
          </a>
        </p>
        <p style="margin-top: 24px;">If you have any questions, just reply to this email — we're happy to help.</p>
        <p>Best regards,<br/>CITECH Learning Hub Team</p>
      </div>
    `,
  });

  console.log("[mailer] Welcome email sent to:", info.messageId);
  return info;
}