import { describe, expect, it } from "vitest";

import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

const SITE = "https://panel.example.com/";

describe("buildEmailHeroUrl", () => {
  it("builds absolute hero URL and trims site slashes", () => {
    expect(buildEmailHeroUrl(SITE, "m1-hero.jpg")).toBe(
      "https://panel.example.com/email/m1-hero.jpg",
    );
  });

  it("rejects non-http(s) site URLs", () => {
    expect(() => buildEmailHeroUrl("ftp://panel.example.com", "m1-hero.jpg")).toThrow(
      /http\(s\)/,
    );
  });

  it("rejects path traversal in hero file names", () => {
    expect(() => buildEmailHeroUrl("https://panel.example.com", "../secrets.jpg")).toThrow(
      /plain file name/,
    );
  });
});

describe("renderEmailLayout", () => {
  const base = {
    title: "Tytuł <test>",
    preheader: "Podgląd & sekret",
    heroUrl: "https://panel.example.com/email/m1-hero.jpg",
    heading: "Nagłówek \"bold\"",
    bodyHtml: "<p>Treść wiadomości.</p>",
  };

  it("renders Panel Trenera brand row and layout shell", () => {
    const html = renderEmailLayout({
      ...base,
      panelLabel: "Panel Trenera",
    });
    expect(html).toContain('lang="pl"');
    expect(html).toContain("Life Plan Academy");
    expect(html).toContain("Panel Trenera");
    expect(html).toContain("Fundacja Marka Kamińskiego");
    expect(html).toContain("#f1f5f7");
    expect(html).toContain("border-radius:18px");
    expect(html).toContain("<!--[if mso]>");
  });

  it("renders Panel Fundacji label", () => {
    const html = renderEmailLayout({
      ...base,
      panelLabel: "Panel Fundacji",
    });
    expect(html).toContain("Panel Fundacji");
  });

  it("escapes XSS payloads in metadata, hero URL, and CTA", () => {
    const html = renderEmailLayout({
      title: '"><img src=x onerror=alert(1)>',
      preheader: "<script>",
      panelLabel: "Panel Trenera",
      heroUrl: 'https://panel.example.com/email/x" onload=alert(1).jpg',
      heading: "<h2>hack</h2>",
      bodyHtml: "<p>OK</p>",
      cta: {
        href: 'javascript:alert("x")',
        label: "<click>",
      },
    });
    expect(html).not.toContain("<script>");
    expect(html).toContain('src="https://panel.example.com/email/x&quot;');
    expect(html).toContain("&quot;");
    expect(html).toContain("&lt;click&gt;");
    expect(html).toContain('href="javascript:alert(&quot;x&quot;)"');
  });

  it("includes optional CTA and afterCtaHtml blocks", () => {
    const html = renderEmailLayout({
      ...base,
      panelLabel: "Panel Trenera",
      cta: { href: "https://panel.example.com/reports", label: "Otwórz" },
      afterCtaHtml: "<p>Po CTA</p>",
    });
    expect(html).toContain("#FFC329");
    expect(html).toContain("Otwórz");
    expect(html).toContain("Po CTA");
    expect(html).toContain('width="600"');
  });
});