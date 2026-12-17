import { Resend } from "resend";

import type { MailSender, OutboundMail, SendMailResult } from "./mail-sender";

export class ResendMailConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResendMailConfigError";
  }
}

export function createResendMailSender(
  apiKey: string,
  from: string,
  options: { requireFrom: boolean },
): MailSender {
  if (options.requireFrom && from.trim() === "") {
    throw new ResendMailConfigError("EMAIL_FROM is required for Resend in production");
  }
  const resend = new Resend(apiKey);
  return {
    async send(mail: OutboundMail): Promise<SendMailResult> {
      const { error } = await resend.emails.send(
        {
          from,
          to: mail.to,
          subject: mail.subject,
          html: mail.html,
          text: mail.text,
        },
        { idempotencyKey: mail.idempotencyKey },
      );
      if (error) {
        return { ok: false, retryable: true };
      }
      return { ok: true };
    },
  };
}