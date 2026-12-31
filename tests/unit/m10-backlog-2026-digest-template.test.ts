import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  M10_COPY,
  renderM10Backlog2026DigestMail,
} from "@/lib/mail/templates/m10-backlog-2026-digest";

const SITE = "https://panel.example.com";

const M10_HERO_SHA256 =
  "ed756259048cff221bd431af7878eb63f96882bfdad360027b3efe3cfe93f213";

describe("renderM10Backlog2026DigestMail", () => {
  it("ships dedicated m10 hero asset under public/email", () => {
    const heroPath = join(process.cwd(), "public/email/m10-hero.jpg");
    const bytes = readFileSync(heroPath);
    expect(bytes.length).toBe(90_348);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(M10_HERO_SHA256);
  });

  it("matches snapshot structure, escaping, and plain text", () => {
    const { subject, html, text } = renderM10Backlog2026DigestMail({
      siteUrl: SITE,
      firstName: "<script>&\"",
      missingMonthIsos: ["2026-01-01", "2026-02-01"],
    });

    expect(subject).toBe(M10_COPY.subject);
    expect(html).toMatchSnapshot();
    expect(text).toMatchSnapshot();
    expect(html).toContain("Cześć, &lt;script&gt;&amp;&quot;!");
    expect(html).not.toContain("<script>");
    expect(html).toContain("styczeń 2026");
    expect(html).toContain("luty 2026");
    expect(html).toContain("raport zerowy");
    expect(html).toContain("/email/m10-hero.jpg");
    expect(html).toContain('alt="Przypomnienie: raporty za 2026 rok"');
    expect(html).not.toContain("<h1");
    expect(html).toContain("</p>\n<ul style");
    expect(html).not.toMatch(/<p[^>]*><ul/);
    expect(text.startsWith("Cześć,")).toBe(true);
    expect(html).toContain("Uzupełnij raporty");
    expect(html).toContain("Zespół Life Plan Academy");
    expect(html).toContain('href="https://panel.example.com/reports"');
    expect(text).toContain("Uzupełnij raporty: https://panel.example.com/reports");
    expect(text).toContain("Cześć, <script>&\"!");
  });

  it("uses greeting fallback without first name", () => {
    const { html, text } = renderM10Backlog2026DigestMail({
      siteUrl: SITE,
      firstName: "   ",
      missingMonthIsos: ["2026-12-01"],
    });
    expect(html).toContain("Cześć!");
    expect(text).toContain("Cześć!");
    expect(html).toContain("grudzień 2026");
  });
});
