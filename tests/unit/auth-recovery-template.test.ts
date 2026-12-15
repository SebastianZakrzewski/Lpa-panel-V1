import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

describe("auth recovery email template", () => {
  const html = readFileSync(
    resolve(process.cwd(), "docs/engineering/email/auth-recovery-template.html"),
    "utf8",
  );

  it("uses short HTML with one button and no password (E01-REQ-75, E01-REQ-76)", () => {
    expect(html).toContain("Ustaw nowe hasło");
    expect(html.match(/<a\b/gi)?.length).toBe(1);
    expect(html.toLowerCase()).not.toContain("password");
    expect(html.toLowerCase()).not.toContain("hasło:");
  });
});