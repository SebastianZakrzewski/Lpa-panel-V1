import { Resend } from "resend";

import type { MailSender, OutboundMail, SendMailResult } from "./mail-sender";

export class ResendMailConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResendMailConfigError";
  }
}

type ResendApiError = {
  name: string;
  message: string;
  statusCode: number | null;
};

function isRetryableStatusCode(statusCode: number | null): boolean {
  if (statusCode === null) {
    return true;
  }
  if (statusCode === 429 || statusCode === 408) {
    return true;
  }
  if (statusCode >= 500) {
    return true;
  }
  if (statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return true;
}

export function classifyResendFailure(error: ResendApiError): {
  retryable: boolean;
  errorName: string;
  statusCode: number | null;
  message: string;
} {
  return {
    retryable: isRetryableStatusCode(error.statusCode),
    errorName: error.name,
    statusCode: error.statusCode,
    message: error.message,
  };
}

export function createResendMailSender(
  apiKey: string,
  from: string,
  options: { requireFrom: boolean; replyTo?: string },
): MailSender {
  if (options.requireFrom && from.trim() === "") {
    throw new ResendMailConfigError("EMAIL_FROM is required for Resend in production");
  }
  const replyTo = options.replyTo?.trim();
  const resend = new Resend(apiKey);
  return {
    async send(mail: OutboundMail): Promise<SendMailResult> {
      try {
        const { error } = await resend.emails.send(
          {
            from,
            to: mail.to,
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
            ...(replyTo ? { replyTo } : {}),
          },
          { idempotencyKey: mail.idempotencyKey },
        );
        if (error) {
          const classified = classifyResendFailure(error);
          return { ok: false, ...classified };
        }
        return { ok: true };
      } catch (thrown) {
        const errorName = thrown instanceof Error ? thrown.name : "Error";
        const message =
          thrown instanceof Error ? thrown.message : "Resend send failed";
        return {
          ok: false,
          retryable: true,
          errorName,
          statusCode: null,
          message,
        };
      }
    },
  };
}