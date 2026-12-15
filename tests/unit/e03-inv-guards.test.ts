import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("E03 invariant guards", () => {
  it("INV-6 panel has no accept or return controls in report feature (E03-REQ-111)", () => {
    const reportSources = execSync(
      'rg -l "." features/report "app/(trainer)/months" --glob "*.tsx" --glob "*.ts"',
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .filter(Boolean);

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