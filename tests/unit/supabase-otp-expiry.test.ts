import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

function parseAuthEmailOtpExpiry(config: string): number | null {
  const lines = config.split("\n");
  let inAuthEmail = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      inAuthEmail = trimmed === "[auth.email]";
      continue;
    }
    if (!inAuthEmail) {
      continue;
    }
    if (trimmed.startsWith("#")) {
      continue;
    }

    const active = trimmed.replace(/\s+#.*$/, "").trim();
    const match = active.match(/^otp_expiry\s*=\s*(\d+)\s*$/);
    if (match) {
      return Number.parseInt(match[1]!, 10);
    }
  }

  return null;
}

describe("E01-REQ-77 — recovery link lifetime", () => {
  it("sets otp_expiry to 3600 seconds under [auth.email] in supabase/config.toml", () => {
    const config = readFileSync("supabase/config.toml", "utf8");
    expect(parseAuthEmailOtpExpiry(config)).toBe(3600);
  });
});