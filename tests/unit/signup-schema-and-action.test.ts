import { describe, expect, it } from "vitest";

import { isAlreadyRegisteredError } from "@/features/account/actions/signup-errors";
import { signupSchema } from "@/features/account/actions/signup-schema";

describe("signupSchema", () => {
  it("requires only email, password, and captchaToken fields", () => {
    const keys = Object.keys(signupSchema.shape).sort();
    expect(keys).toEqual(["captchaToken", "email", "password"]);
  });

  it("uses the empty email sentence", () => {
    const result = signupSchema.safeParse({ email: "", password: "haslo1234", captchaToken: "t" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message === "Uzupełnij e-mail.")).toBe(true);
    }
  });

  it("uses the empty password sentence", () => {
    const result = signupSchema.safeParse({
      email: "trainer@example.com",
      password: "",
      captchaToken: "t",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message === "Uzupełnij hasło.")).toBe(true);
    }
  });

  it("uses the short password sentence", () => {
    const result = signupSchema.safeParse({
      email: "trainer@example.com",
      password: "short",
      captchaToken: "t",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message === "Hasło ma mniej niż 8 znaków.")).toBe(
        true,
      );
    }
  });
});

describe("signupAction error mapping", () => {
  it("treats generic Auth errors separately from already-registered", () => {
    expect(isAlreadyRegisteredError({ message: "User already registered" })).toBe(true);
    expect(isAlreadyRegisteredError({ message: "Database connection failed" })).toBe(false);
  });
});