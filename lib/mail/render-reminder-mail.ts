import { formatDeadlineDayGenitive, formatMonthZa } from "@/lib/mail/polish-month-copy";
import { monthQueryParam } from "@/features/notices/domain/reminder-send-rules";
import type { NotificationKind } from "@/features/notices/domain/notification-kind";

const DUTY_LINE = "Ta wiadomość dotyczy obowiązku raportu." as const;
const BUTTON_LABEL = "Otwórz raport" as const;
const WORDMARK = "Kamiński Foundation" as const;

export function reminderSubject(
  kind: NotificationKind,
  periodMonth: string,
  currentMonthIso: string,
  deadlineDay: number,
): string {
  const monthZa = formatMonthZa(periodMonth);
  if (kind === "month_reminder") {
    const deadline = formatDeadlineDayGenitive(currentMonthIso, deadlineDay);
    return `Raport za ${monthZa}. Termin: ${deadline}.`;
  }
  return `Raport za ${monthZa} jest spóźniony.`;
}

export function reminderBodySentence(
  kind: NotificationKind,
  periodMonth: string,
  currentMonthIso: string,
  deadlineDay: number,
): string {
  const monthZa = formatMonthZa(periodMonth);
  if (kind === "month_reminder") {
    const deadline = formatDeadlineDayGenitive(currentMonthIso, deadlineDay);
    return `Raport za ${monthZa}. Termin: ${deadline}.`;
  }
  return `Raport za ${monthZa} jest spóźniony. Złożenie jest nadal możliwe.`;
}

export function monthReportPath(periodMonth: string): string {
  return `/reports?month=${monthQueryParam(periodMonth)}`;
}

export function renderReminderHtml(params: {
  kind: NotificationKind;
  periodMonth: string;
  currentMonthIso: string;
  deadlineDay: number;
  siteUrl: string;
  /** From EMAIL_FROM when set (owner-supplied); omitted in HTML/text when undefined. */
  fromAddress?: string;
}): { html: string; text: string; buttonUrl: string } {
  const sentence = reminderBodySentence(
    params.kind,
    params.periodMonth,
    params.currentMonthIso,
    params.deadlineDay,
  );
  const relative = monthReportPath(params.periodMonth);
  const buttonUrl = new URL(relative, params.siteUrl).toString();
  const senderFooter = params.fromAddress
    ? `<p style="margin:16px 0 0;font-size:12px;color:#525F70;">${params.fromAddress}</p>`
    : "";
  const senderText = params.fromAddress ? `\n\n${params.fromAddress}` : "";

  const html = `<!DOCTYPE html>
<html lang="pl">
<head><meta charset="utf-8"><title>${reminderSubject(params.kind, params.periodMonth, params.currentMonthIso, params.deadlineDay)}</title></head>
<body style="margin:0;background:#F7F8FA;font-family:Poppins,sans-serif;color:#081A33;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" style="max-width:480px;background:#FFFFFF;border-radius:12px;">
        <tr><td style="padding:32px 24px;font-size:16px;line-height:24px;">
          <p style="margin:0 0 16px;font-weight:600;">${WORDMARK}</p>
          <p style="margin:0 0 24px;">${sentence}</p>
          <a href="${buttonUrl}" style="display:inline-block;min-height:44px;padding:12px 24px;background:#FFD803;color:#081A33;border-radius:30px;text-decoration:none;font-weight:600;">${BUTTON_LABEL}</a>
          <p style="margin:24px 0 0;font-size:14px;line-height:20px;">${DUTY_LINE}</p>
        </td></tr>
      </table>
      ${senderFooter}
    </td></tr>
  </table>
</body></html>`;

  const text = `${WORDMARK}\n\n${sentence}\n\n${buttonUrl}\n\n${DUTY_LINE}${senderText}`;

  return { html, text, buttonUrl };
}