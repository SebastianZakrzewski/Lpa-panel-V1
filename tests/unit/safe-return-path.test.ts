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
    expect(isSafeRelativeReturnPath("/reports")).toBe(true);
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

  it("rejects raw control characters U+0000–U+001F and U+007F (E05-REQ-45)", () => {
    expect(isSafeRelativeReturnPath("/months\u0000")).toBe(false);
    expect(isSafeRelativeReturnPath("/months\u001f")).toBe(false);
    expect(isSafeRelativeReturnPath("/months\u007f")).toBe(false);
  });

  it("rejects percent-encoded control bytes %00–%1F and %7F (E05-REQ-45)", () => {
    expect(isSafeRelativeReturnPath("/months%00")).toBe(false);
    expect(isSafeRelativeReturnPath("/months%1F")).toBe(false);
    expect(isSafeRelativeReturnPath("/months%7f")).toBe(false);
    expect(isSafeRelativeReturnPath("/months%7F")).toBe(false);
  });

  it("rejects backslash raw and percent-encoded %5C (E05-REQ-45)", () => {
    expect(isSafeRelativeReturnPath("/months\\admin")).toBe(false);
    expect(isSafeRelativeReturnPath("/months%5cadmin")).toBe(false);
    expect(isSafeRelativeReturnPath("/months%5Cadmin")).toBe(false);
  });
});

describe("resolveSafeReturnPath", () => {
  it("falls back to role home when candidate is unsafe", () => {
    expect(resolveSafeReturnPath("//evil.example.com", SITE, TRAINER_ROLES)).toBe("/pulpit");
    expect(resolveSafeReturnPath("https://evil.example.com", SITE, TRAINER_ROLES)).toBe("/pulpit");
    expect(resolveSafeReturnPath(undefined, SITE, TRAINER_ROLES)).toBe("/pulpit");
  });

  it("keeps a safe relative path on the panel origin", () => {
    expect(resolveSafeReturnPath("/company?tab=1", SITE, TRAINER_ROLES)).toBe("/company?tab=1");
  });

  it("falls back when the path is outside the user role (AD-72)", () => {
    expect(resolveSafeReturnPath("/admin/matrix", SITE, TRAINER_ROLES)).toBe("/pulpit");
    expect(resolveSafeReturnPath("/reports", SITE, [{ role: "admin" }])).toBe("/admin");
  });

  it("rejects non-shell paths such as auth, api, and gate routes", () => {
    expect(resolveSafeReturnPath("/auth/callback", SITE, TRAINER_ROLES)).toBe("/pulpit");
    expect(resolveSafeReturnPath("/auth/confirm", SITE, TRAINER_ROLES)).toBe("/pulpit");
    expect(resolveSafeReturnPath("/api/exports/workshops", SITE, TRAINER_ROLES)).toBe("/pulpit");
    expect(resolveSafeReturnPath("/login", SITE, TRAINER_ROLES)).toBe("/pulpit");
  });

  it("matches shell prefixes case-insensitively", () => {
    expect(resolveSafeReturnPath("/Pulpit", SITE, TRAINER_ROLES)).toBe("/Pulpit");
    expect(resolveSafeReturnPath("/ADMIN/matrix", SITE, [{ role: "admin" }])).toBe("/ADMIN/matrix");
  });
});