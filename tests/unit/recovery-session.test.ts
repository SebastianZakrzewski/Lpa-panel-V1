import { describe, expect, it } from "vitest";

import { hasRecoveryAuthenticationMethod } from "@/features/account/domain/recovery-session";

describe("hasRecoveryAuthenticationMethod", () => {
  it("accepts otp and recovery amr entries", () => {
    expect(
      hasRecoveryAuthenticationMethod({
        amr: [{ method: "otp", timestamp: 1 }],
      }),
    ).toBe(true);
    expect(
      hasRecoveryAuthenticationMethod({
        amr: [{ method: "recovery", timestamp: 1 }],
      }),
    ).toBe(true);
  });

  it("rejects a normal password sign-in session", () => {
    expect(
      hasRecoveryAuthenticationMethod({
        amr: [{ method: "password", timestamp: 1 }],
      }),
    ).toBe(false);
  });
});