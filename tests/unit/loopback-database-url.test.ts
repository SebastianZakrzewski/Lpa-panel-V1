import { describe, expect, it } from "vitest";

import {
  assertLoopbackDatabaseUrl,
} from "../../scripts/loopback-database-url.mjs";

describe("unit / loopback DATABASE_URL guard", () => {
  it("accepts 127.0.0.1, localhost, and ::1", () => {
    expect(
      assertLoopbackDatabaseUrl("postgresql://u:p@127.0.0.1:5432/postgres"),
    ).toContain("127.0.0.1");
    expect(
      assertLoopbackDatabaseUrl("postgresql://u:p@localhost:5432/postgres"),
    ).toContain("localhost");
    expect(
      assertLoopbackDatabaseUrl("postgresql://u:p@[::1]:5432/postgres"),
    ).toContain("[::1]");
  });

  it("refuses non-loopback and unparsable URLs", () => {
    expect(() =>
      assertLoopbackDatabaseUrl("postgresql://u:p@db.invalid:5432/x"),
    ).toThrow(/not loopback-only/i);
    expect(() => assertLoopbackDatabaseUrl("not-a-url")).toThrow(/not a valid URL/i);
  });
});