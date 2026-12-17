import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("E08-11 county seed migration", () => {
  const migrationPath = path.join(
    process.cwd(),
    "supabase/migrations/20251216160000_e08_11_county_seed.sql",
  );
  const sql = readFileSync(migrationPath, "utf8");

  it("inserts counties only with idempotent conflict handling (E08-11-REQ-01)", () => {
    expect(sql).toMatch(/INSERT\s+INTO\s+lpa\.counties\b/i);
    expect(sql).toMatch(/ON\s+CONFLICT\s+\(voivodeship_code,\s*code\)\s+DO\s+NOTHING/i);
    expect(sql).not.toMatch(/\bUPDATE\s+lpa\.facilities\b/i);
    expect(sql).not.toMatch(/\bDELETE\s+FROM\s+lpa\.facilities\b/i);
  });

  it("contains three hundred eighty county value rows", () => {
    const valueRows = sql.match(/^\s+\('/gm);
    expect(valueRows?.length).toBe(380);
  });
});