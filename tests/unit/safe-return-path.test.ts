import { describe, expect, it } from "vitest";

import {
  isSafeRelativeReturnPath,
  resolveSafeReturnPath,
} from "@/features/account/domain/safe-return-path";

const SITE = "http://127.0.0.1:3000";
const TRAINER_ROLES = [{ role: "trainer" as const }];

describe("isSafeRelativeReturnPath", () => {
  it("accepts a same-origin relative path", () => {
    expect(isSafeRelativeReturnPath("/months")).toBe(true);
  });

  it("rejects protocol-relative and absolute URLs", () => {
    expect(isSafeRelativeReturnPath("//evil.example.com/x")).toBe(false);
    expect(isSafeRelativeReturnPath("https://evil.example.com/x")).toBe(false);
    expect(isSafeRelativeReturnPath("/\\evil")).toBe(false);
  });

  it("rejects doubled slashes and encoded schemes", () => {
    expect(isSafeRelativeReturnPath("/foo//bar")).toBe(false);
    expect(isSafeRelativeReturnPath("/%2f%2fevil.example.com")).toBe(false);
  });
});

describe("resolveSafeReturnPath", () => {
  it("falls back to role home when candidate is unsafe", () => {
    expect(resolveSafeReturnPath("//evil.example.com", SITE, TRAINER_ROLES)).toBe("/months");
    expect(resolveSafeReturnPath("https://evil.example.com", SITE, TRAINER_ROLES)).toBe("/months");
    expect(resolveSafeReturnPath(undefined, SITE, TRAINER_ROLES)).toBe("/months");
  });

  it("keeps a safe relative path on the panel origin", () => {
    expect(resolveSafeReturnPath("/company?tab=1", SITE, TRAINER_ROLES)).toBe("/company?tab=1");
  });
});