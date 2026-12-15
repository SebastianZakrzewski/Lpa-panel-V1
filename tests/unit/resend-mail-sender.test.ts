import { describe, expect, it } from "vitest";

import { createResendMailSender, ResendMailConfigError } from "@/lib/mail/resend-mail-sender";

describe("createResendMailSender", () => {
  it("requires EMAIL_FROM when requireFrom is true (production)", () => {
    expect(() =>
      createResendMailSender("re_test", "", { requireFrom: true }),
    ).toThrow(ResendMailConfigError);
  });
});