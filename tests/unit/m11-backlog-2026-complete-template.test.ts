import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  M11_COPY,
  renderM11Backlog2026CompleteMail,
} from "@/lib/mail/templates/m11-backlog-2026-complete";

const SITE = "https://panel.example.com";

const M11_HERO_SHA256 =
  "a99dfb8b0da905ee32033b3023fa83907e7cb02b5c6437227e501c7ecdbc41a3";

describe("renderM11Backlog2026CompleteMail", () => {
  it("ships dedicated m11 hero asset under public/email", () => {
    const heroPath = join(process.cwd(), "public/email/m11-hero.jpg");
    const bytes = readFileSync(heroPath);
    expect(bytes.length).toBe(92_048);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(M11_HERO_SHA256);
  });

  it("matches snapshot, escaping, and plain text without duplicate H1", () => {
    const { subject, html, text } = renderM11Backlog2026CompleteMail({
      siteUrl: SITE,
      firstName: "<img>",
    });

    expect(subject).toBe(M11_COPY.subject);
    expect(html).toMatchSnapshot();
    expect(text).toMatchSnapshot();
    expect(html).toContain("/email/m11-hero.jpg");
    expect(html).toContain('alt="Potwierdzenie: komplet raportów za 2026 rok"');
    expect(html).not.toContain("<h1");
    expect(html).toContain("Cześć, &lt;img&gt;!");
    expect(html).toContain("Wszystkie raporty za 2026 rok są już złożone");
    expect(html).toContain("Zespół Life Plan Academy");
    expect(html).not.toMatch(/12 raport/);
    expect(text.startsWith("Cześć,")).toBe(true);
    expect(html).toContain('href="https://panel.example.com/reports"');
    expect(text).toContain("Przejdź do panelu: https://panel.example.com/reports");
  });
});