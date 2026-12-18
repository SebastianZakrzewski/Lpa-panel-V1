import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("E04 classifier guards", () => {
  it("exports a single classifyMonths function in report domain (E04-REQ-01, E04-REQ-09)", () => {
    const body = readFileSync("features/report/domain/classify-months.ts", "utf8");
    expect(body).toMatch(/export function classifyMonths/);
    expect(body).not.toMatch(/export function classifyMonth[^s]/);
    expect(
      readFileSync("features/report/server/load-moje-warsztaty-hub.ts", "utf8"),
    ).toMatch(/classifyTrainerMonthsFromReportRows/);
    expect(readFileSync("features/report/server/load-month-report-page.ts", "utf8")).toMatch(
      /classifyTrainerMonth/,
    );
  });

  it("does not derive first_reporting_month from created_at (E04-REQ-12)", () => {
    const body = readFileSync("features/report/domain/classify-months.ts", "utf8");
    expect(body).not.toMatch(/created_at/);
  });
});