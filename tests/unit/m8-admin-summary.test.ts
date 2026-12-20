import { describe, expect, it } from "vitest";

import { renderM8AdminSummaryMail } from "@/lib/mail/templates/m8-admin-summary";
import { warsawInstant } from "@/lib/dates/warsaw";

const SITE = "https://panel.example.com";

describe("renderM8AdminSummaryMail", () => {
  const asOf = warsawInstant(2027, 1, 6, 9, 5);

  it("subject, preheader with missing trainers, brand, hero, KPI, Warsaw as-of, CTA", () => {
    const { subject, html, text } = renderM8AdminSummaryMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      asOf,
      submittedCount: 12,
      totalCount: 14,
      missingTrainers: [
        { firstName: "Jan", lastName: "Kowalski", email: "jan-kowalski@cron.test" },
        { firstName: "Ewa", lastName: "Nowak", email: "ewa-nowak@cron.test" },
      ],
    });

    expect(subject).toBe("Podsumowanie raportów LPA za grudzień: 12/14 złożonych");
    expect(html).toContain("Panel Fundacji");
    expect(html).toContain("m8-hero.jpg");
    expect(html).toContain("<strong style=\"font-size:24px;line-height:32px\">12 z 14</strong>");
    expect(html).toContain("<strong style=\"font-size:24px;line-height:32px\">2</strong>");
    expect(html).toContain("Liczba brakujących raportów po terminie: 2.");
    expect(html).toContain("Stan na 6 stycznia 2027, godz. 9:05");
    expect(html).toContain("Otwórz matrycę raportów");
    expect(html).toContain(`${SITE}/admin`);
    expect(text).toContain("Złożone raporty: 12 z 14");
    expect(text).toContain("Brak raportu: 2");
    expect(text).toContain(`Otwórz matrycę raportów: ${SITE}/admin`);
  });

  it("preheader and body when all trainers submitted", () => {
    const { html, text } = renderM8AdminSummaryMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      asOf,
      submittedCount: 3,
      totalCount: 3,
      missingTrainers: [],
    });

    expect(html).toContain("Wszyscy aktywni trenerzy złożyli raport za grudzień.");
    expect(html).toContain("Wszyscy aktywni trenerzy złożyli już raport za <strong>grudzień</strong>.");
    expect(text).toContain("Wszyscy aktywni trenerzy złożyli już raport za grudzień.");
    expect(text).toContain("Brak raportu: 0");
  });

  it("HTML-escapes XSS in trainer names and blank-name fallback", () => {
    const { html } = renderM8AdminSummaryMail({
      periodMonth: "2026-12-01",
      siteUrl: SITE,
      asOf,
      submittedCount: 0,
      totalCount: 2,
      missingTrainers: [
        {
          firstName: "<script>",
          lastName: "alert(1)</script>",
          email: "safe-trainer@cron.test",
        },
        { firstName: null, lastName: null, email: "noname-trainer@cron.test" },
      ],
    });

    expect(html).not.toContain("<script>alert");
    expect(html).toContain("&lt;script&gt; alert(1)&lt;/script&gt; ·");
    expect(html).toContain("Trenerzy bez raportu");
    expect(html).toContain("Trener · noname-trainer@cron.test");
  });
});