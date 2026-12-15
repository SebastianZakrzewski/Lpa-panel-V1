import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function listReportSources(): string[] {
  try {
    const raw = execSync(
      `git grep -l '.' -- features/report 'app/(trainer)/months' -- '*.tsx' '*.ts'`,
      { encoding: "utf8" },
    ).trim();
    if (!raw) {
      return [];
    }
    return raw
      .split("\n")
      .filter(Boolean)
      .filter((file) => !file.startsWith("tests/"));
  } catch (err) {
    const status =
      err && typeof err === "object" && "status" in err
        ? (err as { status?: number }).status
        : undefined;
    if (status === 1) {
      return [];
    }
    throw err;
  }
}

describe("E03 invariant guards", () => {
  it("INV-6 panel has no accept or return controls in report feature (E03-REQ-111)", () => {
    const reportSources = listReportSources();
    const forbidden = /(acceptReport|returnReport|Przyjmij|Zwróć raport)/i;
    for (const file of reportSources) {
      const body = readFileSync(file, "utf8");
      expect(body).not.toMatch(forbidden);
    }
  });

  it("INV-11 domain rejects month move (E03-REQ-27)", () => {
    const body = readFileSync("features/report/domain/workshop-report.ts", "utf8");
    expect(body).toMatch(/isDateInReportMonth/);
  });

  it("INV-4 domain mirrors facility completeness (E03-REQ-72)", () => {
    const body = readFileSync("features/report/domain/workshop-report.ts", "utf8");
    expect(body).toMatch(/isFacilityCompleteForSubmit/);
  });
});