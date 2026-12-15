import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("panel must not query agreement_rates from app code (E03-REQ-63)", () => {
  it("has no agreement_rates reference under features/ or app/", () => {
    const raw = execSync(
      `git grep -n 'agreement_rates' -- features app -- ':!**/*.md' || true`,
      { encoding: "utf8" },
    ).trim();
    expect(raw).toBe("");
  });
});