import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("ResetPasswordForm copy (E01-REQ-78)", () => {
  it("sets the new-password Input label prop from the story", () => {
    const source = readFileSync("features/account/components/reset-password-form.tsx", "utf8");
    expect(source).toMatch(
      /label="Nowe hasło \(co najmniej 8 znaków\)"\s*\n\s*name="password"/,
    );
  });
});