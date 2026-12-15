import type { MailSender, OutboundMail, SendMailResult } from "./mail-sender";

export type RecordedMail = OutboundMail & { sentAt: string };

export function createFakeMailSender(): MailSender & { sent: RecordedMail[] } {
  const sent: RecordedMail[] = [];
  return {
    sent,
    async send(mail: OutboundMail): Promise<SendMailResult> {
      sent.push({ ...mail, sentAt: new Date().toISOString() });
      return { ok: true };
    },
  };
}