import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("E08-03 migration file", () => {
  const migrationPath = path.join(
    process.cwd(),
    "supabase/migrations/20251216130000_e08_03_report_month_workshop_columns.sql",
  );
  const sql = readFileSync(migrationPath, "utf8");

  it("documents irreversibility of generated report_month (E08-03-REQ-08)", () => {
    expect(sql).toMatch(/null delivery_date/i);
    expect(sql).toMatch(/GENERATED ALWAYS|Irreversible/i);
  });

  it("includes teaching_periods=0 preflight before tightening (E08-03-REQ-06)", () => {
    expect(sql).toMatch(/teaching_periods\s*=\s*0/i);
    expect(sql).toMatch(/DROP CONSTRAINT workshops_teaching_periods_check/i);
    expect(sql).toMatch(/teaching_periods >= 1/i);
  });

  it("does not add a foreign key on co_trainer_text (E08-03-REQ-09)", () => {
    expect(sql).not.toMatch(/co_trainer_text[\s\S]*REFERENCES\s+auth\.users/i);
    expect(sql).not.toMatch(/FOREIGN KEY.*co_trainer_text/i);
  });
});