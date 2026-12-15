import { Resend } from "resend";

import type { MailSender, OutboundMail, SendMailResult } from "./mail-sender";

export function createResendMailSender(apiKey: string, from: string): MailSender {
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