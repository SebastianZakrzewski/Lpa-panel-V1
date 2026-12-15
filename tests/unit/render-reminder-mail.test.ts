import { describe, expect, it } from "vitest";

import {
  monthReportPath,
  reminderBodySentence,
  reminderSubject,
  EMAIL_FROM_PATTERN,
  renderReminderHtml,
} from "@/lib/mail/render-reminder-mail";

const SITE = "https://panel.example.com";

describe("render-reminder-mail (E05-REQ-31..42, AD-74)", () => {
  it("uses settled subjects and month link without sensitive fields", () => {
    const period = "2026-02-01";
    const current = "2026-03-01";
    expect(reminderSubject("month_reminder", period, current, 5)).toBe(
      "Raport za luty. Termin: 5 marca.",
    );
    expect(reminderSubject("late_notice", period, current, 5)).toBe(
      "Raport za luty jest spóźniony.",
    );
    expect(monthReportPath(period)).toBe("/months?month=2026-02");

    const { html, text } = renderReminderHtml({
      kind: "month_reminder",
      periodMonth: period,
      currentMonthIso: current,
      deadlineDay: 5,
      siteUrl: SITE,
    });
    expect(html).toContain("Otwórz raport");
    expect(html).toContain("Ta wiadomość dotyczy obowiązku raportu.");
    expect(html).not.toMatch(/<img\b/i);
    expect(text).toContain(EMAIL_FROM_PATTERN);
    expect(html + text).not.toMatch(/PESEL|pesel|stawka|grosz/i);
  });
});