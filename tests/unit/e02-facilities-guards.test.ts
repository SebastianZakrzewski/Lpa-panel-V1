import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

describe("unit / E02 facilities guards", () => {
  it("does not import the service-role client in features/facilities (E02-REQ-81)", () => {
    const root = join(process.cwd(), "features/facilities");
    const files = walkTs(root);
  const joined = files.map((f) => readFileSync(f, "utf8")).join("\n");
    expect(joined).not.toMatch(/service-role|SERVICE_ROLE/);
  });

  it("save action issues no DELETE (E02-REQ-47)", () => {
    const source = readFileSync(
      "features/facilities/actions/save-facility-action.ts",
      "utf8",
    );
    expect(source).not.toMatch(/\bdelete\b/i);
  });

  it("keeps phase-2 pgTAP out of supabase/tests (E02-REQ-73)", () => {
    const names = readdirSync(join(process.cwd(), "supabase/tests"));
    expect(names.some((n) => n.includes("phase2"))).toBe(false);
    expect(
      names.some((n) => n.includes("facilities") && n.includes("phase")),
    ).toBe(false);
  });

  it("does not call submit_monthly_report in admin facilities code (E02-REQ-126)", () => {
    const root = join(process.cwd(), "features/facilities");
    const files = walkTs(root);
    const appAdmin = readFileSync("app/(admin)/admin/facilities/page.tsx", "utf8");
    const joined = [...files.map((f) => readFileSync(f, "utf8")), appAdmin].join("\n");
    expect(joined).not.toMatch(/submit_monthly_report/);
  });
});

function walkTs(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkTs(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}