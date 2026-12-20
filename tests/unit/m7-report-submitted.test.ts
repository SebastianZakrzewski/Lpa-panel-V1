import { describe, expect, it } from "vitest";

import { renderM7ReportSubmittedMail } from "@/lib/mail/templates/m7-report-submitted";

const SITE = "https://panel.example.com";

describe("renderM7ReportSubmittedMail", () => {
  it("subject, preheader, brand bar, hero, and CTA month param", () => {
    const { subject, html } = renderM7ReportSubmittedMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      firstName: "Anna",
      reportKind: "workshops",
      workshopCount: 4,
      submittedAt: new Date("2027-01-04T09:35:00.000Z"),
    });
    expect(subject).toBe("Mamy Twój raport za grudzień!");
    expect(html).toContain("Dziękujemy! Raport został poprawnie złożony.");
    expect(html).toContain("Panel Trenera");
    expect(html).toContain("m7-hero.jpg");
    expect(html).toContain("/reports?month=2026-12");
    expect(html).toContain("Zobacz raport");
  });

  it("nominative greeting and XSS escaping in firstName", () => {
    const { html, text } = renderM7ReportSubmittedMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      firstName: "<img onerror=alert(1)>",
      reportKind: "zero",
      workshopCount: 0,
      submittedAt: new Date("2027-01-04T09:35:00.000Z"),
    });
    expect(html).toContain("Cześć, &lt;img onerror=alert(1)&gt;!");
    expect(html).not.toContain("<img onerror");
    expect(text).toContain("Cześć, <img onerror=alert(1)>!");
  });

  it("blank firstName fallback", () => {
    const { html } = renderM7ReportSubmittedMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      firstName: "   ",
      reportKind: "zero",
      workshopCount: 0,
      submittedAt: new Date("2027-01-04T09:35:00.000Z"),
    });
    expect(html).toContain(">Cześć!</p>");
    expect(html).not.toContain("Cześć,  ");
  });

  it("workshops and zero report type lines in summary card", () => {
    const workshops = renderM7ReportSubmittedMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      firstName: "Anna",
      reportKind: "workshops",
      workshopCount: 4,
      submittedAt: new Date("2027-01-04T09:35:00.000Z"),
    });
    expect(workshops.html).toContain("Liczba warsztatów: 4");
    expect(workshops.text).toContain("Typ raportu: Liczba warsztatów: 4");

    const zero = renderM7ReportSubmittedMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      firstName: "Anna",
      reportKind: "zero",
      workshopCount: 0,
      submittedAt: new Date("2027-01-04T09:35:00.000Z"),
    });
    expect(zero.html).toContain("Raport zerowy");
    expect(zero.text).toContain("Typ raportu: Raport zerowy");
  });

  it("formats submitted_at in Europe/Warsaw (CET winter and CEST summer)", () => {
    const winter = renderM7ReportSubmittedMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      firstName: "Anna",
      reportKind: "workshops",
      workshopCount: 1,
      submittedAt: new Date("2027-01-04T09:35:00.000Z"),
    });
    expect(winter.html).toContain("04.01.2027, 10:35");
    expect(winter.text).toContain("Data złożenia: 04.01.2027, 10:35");

    const summer = renderM7ReportSubmittedMail({
      periodMonth: "2026-07-01",
      siteUrl: SITE,
      firstName: "Anna",
      reportKind: "workshops",
      workshopCount: 1,
      submittedAt: new Date("2027-07-04T08:35:00.000Z"),
    });
    expect(summer.html).toContain("04.07.2027, 10:35");
    expect(summer.text).toContain("Data złożenia: 04.07.2027, 10:35");
  });

  it("plain-text parity with greeting and confirmation", () => {
    const { text } = renderM7ReportSubmittedMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      firstName: "Anna",
      reportKind: "workshops",
      workshopCount: 2,
      submittedAt: new Date("2027-01-04T09:35:00.000Z"),
    });
    expect(text).toContain("Mamy Twój raport za grudzień!");
    expect(text).toContain("Cześć, Anna!");
    expect(text).toContain("Twój raport za grudzień został poprawnie złożony. Dziękujemy!");
    expect(text).toContain("Zobacz raport: https://panel.example.com/reports?month=2026-12");
  });
});