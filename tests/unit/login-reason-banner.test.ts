import { describe, expect, it } from "vitest";

import { resolveLoginReasonAlertMessage } from "@/lib/auth/login-reason-banner";

describe("resolveLoginReasonAlertMessage", () => {
  it("maps oauth_cancelled", () => {
    expect(resolveLoginReasonAlertMessage("oauth_cancelled")).toBe(
      "Logowanie przez Google zostało przerwane.",
    );
  });

  it("maps oauth_failed", () => {
    expect(resolveLoginReasonAlertMessage("oauth_failed")).toBe(
      "Nie udało się zalogować przez Google. Spróbuj ponownie.",
    );
  });

  it("maps no_access", () => {
    expect(resolveLoginReasonAlertMessage("no_access")).toBe(
      "To konto nie ma dostępu do panelu. Skontaktuj się z administratorem.",
    );
  });

  it("returns null for otp_expired (handled separately on login page)", () => {
    expect(resolveLoginReasonAlertMessage("otp_expired")).toBeNull();
  });

  it("returns null for unknown reasons", () => {
    expect(resolveLoginReasonAlertMessage(null)).toBeNull();
    expect(resolveLoginReasonAlertMessage("other")).toBeNull();
  });
});