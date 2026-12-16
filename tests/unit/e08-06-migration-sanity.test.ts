import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("E08-06 migration file", () => {
  const sql = readFileSync(
    "supabase/migrations/20251216150000_e08_06_workshop_form_submit.sql",
    "utf8",
  );

  it("documents rollback restoring the 2-argument submit body (E08-06-REQ-13)", () => {
    expect(sql).toMatch(/restore the previous 2-argument submit_monthly_report body/i);
  });

  it("replaces submit with p_declared and fails the 2-arg overload (E08-06-REQ-10)", () => {
    expect(sql).toMatch(/p_declared boolean/);
    expect(sql).toMatch(/declaration_required/);
  });
});