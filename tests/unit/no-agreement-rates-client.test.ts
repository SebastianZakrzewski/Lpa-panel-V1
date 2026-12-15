import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("panel must not query agreement_rates from app code (E03-REQ-63)", () => {
  it("has no agreement_rates reference under features/ or app/", () => {
    let matches = "";
    try {
      matches = execSync(
        'rg -n "agreement_rates" features app --glob "!**/*.md"',
        { encoding: "utf8" },
      ).trim();
    } catch {
      matches = "";
    }
    expect(matches).toBe("");
  });
});