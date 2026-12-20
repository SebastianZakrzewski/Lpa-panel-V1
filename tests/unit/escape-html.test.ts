import { describe, expect, it } from "vitest";

import { escapeHtml, formatTrainerGreeting } from "@/lib/mail/escape-html";

describe("escapeHtml", () => {
  it.each([
    ["&", "&amp;"],
    ["<", "&lt;"],
    [">", "&gt;"],
    ['"', "&quot;"],
    ["'", "&#39;"],
    ['<script>alert("x")</script>', "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"],
  ])("escapes %j to %j", (input, expected) => {
    expect(escapeHtml(input)).toBe(expected);
  });
});

describe("formatTrainerGreeting", () => {
  it("uses nominative greeting when first name has content", () => {
    expect(formatTrainerGreeting("  Anna  ")).toBe("Cześć, Anna!");
  });

  it.each([undefined, null, "", "   "])("falls back when firstName is %j", (value) => {
    expect(formatTrainerGreeting(value)).toBe("Cześć!");
  });
});