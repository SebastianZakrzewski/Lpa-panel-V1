import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { renderM10Backlog2026DigestMail } from "@/lib/mail/templates/m10-backlog-2026-digest";

const SITE = "https://panel.example.com";

const M10_HERO_SHA256 =
  "ae522c6965622749388b2d1abdaa6a96929044526d5b2f7ec91ed5c38ee97692";

describe("renderM10Backlog2026DigestMail", () => {
  it("ships dedicated m10 hero asset under public/email", () => {
    const heroPath = join(process.cwd(), "public/email/m10-hero.jpg");
    const bytes = readFileSync(heroPath);
    expect(bytes.length).toBe(94_667);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(M10_HERO_SHA256);
  });

  it("matches snapshot structure, escaping, and plain text", () => {
    const { subject, html, text } = renderM10Backlog2026DigestMail({
      siteUrl: SITE,
      firstName: "<script>&\"",
      missingMonthIsos: ["2026-01-01", "2026-02-01"],
    });

    expect(subject).toBe("Uzupełnij raporty za 2026 rok – Panel Trenera LPA");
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
    expect(text.startsWith("Cześć,")).toBe(true);
    expect(html).toContain('href="https://panel.example.com/"');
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