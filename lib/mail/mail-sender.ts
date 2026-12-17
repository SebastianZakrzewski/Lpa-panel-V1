export type OutboundMail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey: string;
};

export type SendMailResult =
  | { ok: true }
  | { ok: false; retryable: boolean };

export interface MailSender {
  send(mail: OutboundMail): Promise<SendMailResult>;
}