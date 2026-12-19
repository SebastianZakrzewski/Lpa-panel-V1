import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("admin export default month (BUG-019)", () => {
  it("passes selectedMonth to export panel without monthInUrl gate", () => {
    const exportPage = readFileSync("app/(admin)/admin/export/page.tsx", "utf8");
    expect(exportPage).toMatch(/exportMonth=\{selectedMonth\}/);
    expect(exportPage).not.toMatch(/monthInUrl \? selectedMonth : null/);
  });

  it("passes selectedMonth to toolbar export buttons without monthInUrl gate", () => {
    const toolbar = readFileSync("features/admin/components/admin-month-toolbar.tsx", "utf8");
    expect(toolbar).toMatch(/selectedMonth=\{selectedMonth\}/);
    expect(toolbar).not.toMatch(/monthInUrl \? selectedMonth : null/);
  });
});