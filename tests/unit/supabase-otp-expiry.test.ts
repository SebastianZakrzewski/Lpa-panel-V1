import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("E01-REQ-77 — recovery link lifetime", () => {
  it("sets otp_expiry to 3600 seconds in supabase/config.toml", () => {
    const config = readFileSync("supabase/config.toml", "utf8");
    expect(config).toMatch(/otp_expiry\s*=\s*3600/);
  });
});