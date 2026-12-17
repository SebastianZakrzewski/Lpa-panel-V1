import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { primaryActionPillClassName } from "@/lib/ui/focus-ring";

describe("story 23 — remaining prototype visual parity", () => {
  it("admin command menu links Eksport raportów with month query", () => {
    const source = readFileSync("features/admin/components/admin-command-menu.tsx", "utf8");
    expect(source).toContain("ADMIN_NAV_EXPORT");
    expect(source).toMatch(/\/admin\/export\$\{monthQs\}/);
  });

  it("matrix list keeps displayName for W3 / FR-127", () => {
    const source = readFileSync("features/admin/components/admin-matrix-list.tsx", "utf8");
    expect(source).toMatch(/row\.displayName/);
    expect(source).not.toMatch(/row\.companyName/);
  });

  it("primaryActionPillClassName matches 32 px hub pill", () => {
    expect(primaryActionPillClassName).toMatch(/min-h-8/);
    expect(primaryActionPillClassName).not.toMatch(/min-h-11/);
  });

  it("auth-gate secondary links use AUTH_GATE_NAV_LINK_CLASS", () => {
    for (const file of [
      "features/account/components/check-mail-panel.tsx",
      "lib/ui/components/ui/signup-page.tsx",
      "lib/ui/components/ui/forgot-password-page.tsx",
    ]) {
      const source = readFileSync(file, "utf8");
      expect(source).toMatch(/AUTH_GATE_NAV_LINK_CLASS/);
      expect(source).toMatch(/className=\{AUTH_GATE_NAV_LINK_CLASS\}/);
    }
  });
});