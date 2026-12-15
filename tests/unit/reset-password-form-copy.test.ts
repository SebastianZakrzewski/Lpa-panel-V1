import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("ResetPasswordForm copy (E01-REQ-78)", () => {
  it("shows the co najmniej 8 znaków label on the new-password field", () => {
    const source = readFileSync("features/account/components/reset-password-form.tsx", "utf8");
    expect(source).toContain("Nowe hasło (co najmniej 8 znaków)");
  });
});