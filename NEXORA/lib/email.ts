import type { ContactMessage } from '@prisma/client';

/**
 * Send a contact notification email through SMTP.
 * Returns false when SMTP is not configured or the
 * delivery fails - in both cases the message is already persisted
 * in PostgreSQL and nothing is lost.
 */
export async function sendContactNotification(
  message: ContactMessage
): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const to = process.env.CONTACT_NOTIFY_EMAIL;
  if (!host || !to) return false;

  try {
    const nodemailer = await import('nodemailer');
    const port = Number.parseInt(process.env.SMTP_PORT ?? '587', 10);
    const transport = nodemailer.createTransport({
      host,
      port: Number.isFinite(port) ? port : 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined,
    });

    await transport.sendMail({
      from: process.env.SMTP_USER ?? 'noreply@nexora.local',
      to,
      subject: `[NEXORA] New contact message: ${message.subject}`,
      text: [
        `Name: ${message.name}`,
        `Email: ${message.email}`,
        `Subject: ${message.subject}`,
        `Locale: ${message.locale}`,
        '',
        message.message,
      ].join('\n'),
    });
    return true;
  } catch (error) {
    console.error('[email] contact notification failed', error);
    return false;
  }
}
