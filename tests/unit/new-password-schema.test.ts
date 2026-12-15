import { describe, expect, it } from "vitest";

import { newPasswordSchema } from "@/features/account/domain/new-password-schema";

describe("newPasswordSchema (E01-REQ-72)", () => {
  it("accepts an 8-character letters-only password without a character-class rule", () => {
    const result = newPasswordSchema.safeParse({
      password: "abcdefgh",
      passwordConfirm: "abcdefgh",
    });
    expect(result.success).toBe(true);
  });

  it("accepts an 8-character digits-only password without a character-class rule", () => {
    const result = newPasswordSchema.safeParse({
      password: "12345678",
      passwordConfirm: "12345678",
    });
    expect(result.success).toBe(true);
  });
});