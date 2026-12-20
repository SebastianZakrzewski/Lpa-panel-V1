export type OutboundMail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey: string;
};

export type SendMailFailure = {
  ok: false;
  retryable: boolean;
  errorName?: string;
  statusCode?: number | null;
  message?: string;
};

export type SendMailResult = { ok: true } | SendMailFailure;

export interface MailSender {
  send(mail: OutboundMail): Promise<SendMailResult>;
}