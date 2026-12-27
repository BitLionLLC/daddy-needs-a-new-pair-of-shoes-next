import "server-only";
import { createTransport } from "nodemailer";
import { site } from "@/config";

export interface Mail {
  subject: string;
  text: string;
  replyTo?: string;
}

/** Emails the owner. Throws if the settings in .env.example are missing, or if the mail can't be sent. */
export async function mailOwner({ subject, text, replyTo }: Mail): Promise<void> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FEEDBACK_TO } = process.env;
  if (!SMTP_USER || !SMTP_PASS) throw new Error("SMTP_USER and SMTP_PASS are not set. See .env.example.");
  const port = Number(SMTP_PORT || 465);
  const transport = createTransport({
    host: SMTP_HOST || "smtp.gmail.com",
    port,
    // Port 465 is encrypted from the start. Others must switch to encryption before the password is sent.
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    // Someone is watching a button, so give up quickly.
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 8_000,
  });
  await transport.sendMail({
    from: { name: site.name, address: SMTP_USER },
    to: FEEDBACK_TO || SMTP_USER,
    replyTo,
    subject,
    text,
  });
}
