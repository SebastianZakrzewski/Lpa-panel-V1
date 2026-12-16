import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("E08-02 migration file", () => {
  const migrationPath = path.join(
    process.cwd(),
    "supabase/migrations/20251216120000_e08_02_dictionaries_facility_columns.sql",
  );
  const sql = readFileSync(migrationPath, "utf8");

  it("does not seed counties (E08-02-REQ-07)", () => {
    expect(sql).not.toMatch(/INSERT\s+INTO\s+lpa\.counties\b/i);
  });

  it("does not rebuild report_month (E08-02-REQ-07)", () => {
    expect(sql).not.toMatch(/DROP\s+COLUMN\s+report_month/i);
    expect(sql).not.toMatch(/GENERATED\s+ALWAYS/i);
    expect(sql).not.toMatch(/workshops_guard_report_month/i);
  });
});