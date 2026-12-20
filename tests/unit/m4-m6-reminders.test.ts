import { describe, expect, it } from "vitest";

import { renderM4M6ReminderMail } from "@/lib/mail/templates/m4-m6-reminders";

const SITE = "https://panel.example.com";

describe("renderM4M6ReminderMail", () => {
  it("M4 subject, escaping and blank firstName fallback", () => {
    const { subject, html, text } = renderM4M6ReminderMail({
      kind: "month_reminder",
      periodMonth: "2026-02-01",
      currentMonthIso: "2026-03-01",
      deadlineDay: 5,
      siteUrl: SITE,
      firstName: "<script>",
    });
    expect(subject).toBe("Czas na raport za luty – termin do 5 marca");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).toContain("Cześć, &lt;script&gt;!");
    expect(text).toContain("Cześć, <script>!");
    expect(html).toContain("/reports?month=2026-02");
    expect(html).toContain("Masz czas <strong>do ");
    expect(html).toContain("Panel Trenera");
    expect(html).toContain("m4-hero.jpg");
  });

  it("M5 copy and greeting without firstName", () => {
    const { subject, html } = renderM4M6ReminderMail({
      kind: "deadline_day",
      periodMonth: "2026-02-01",
      currentMonthIso: "2026-03-01",
      deadlineDay: 5,
      siteUrl: SITE,
      firstName: "  ",
    });
    expect(subject).toBe("Dziś mija termin raportu za luty");
    expect(html).toContain("Cześć!");
    expect(html).toContain("Dokończ raport");
    expect(html).toContain("m5-hero.jpg");
  });

  it("M6 late notice copy", () => {
    const { subject, html } = renderM4M6ReminderMail({
      kind: "late_notice",
      periodMonth: "2026-02-01",
      currentMonthIso: "2026-03-01",
      deadlineDay: 5,
      siteUrl: SITE,
      firstName: "Anna",
    });
    expect(subject).toBe("Raport za luty jest po terminie");
    expect(html).toContain("Cześć, Anna!");
    expect(html).toContain("Złóż raport teraz");
    expect(html).toContain("m6-hero.jpg");
  });
});