import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";

function gitGrepAgreementRates(): string {
  try {
    return execSync(`git grep -n 'agreement_rates' -- features app -- ':!**/*.md'`, {
      encoding: "utf8",
    }).trim();
  } catch (err) {
    const status =
      err && typeof err === "object" && "status" in err
        ? (err as { status?: number }).status
        : undefined;
    if (status === 1) {
      return "";
    }
    throw err;
  }
}

describe("panel must not query agreement_rates from app code (E03-REQ-63)", () => {
  it("has no agreement_rates reference under features/ or app/", () => {
    const matches = gitGrepAgreementRates();
    expect(matches).toBe("");
  });
});