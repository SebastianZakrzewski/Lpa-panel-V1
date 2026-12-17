import { beforeEach, describe, expect, it, vi } from "vitest";

const execFileSyncMock = vi.hoisted(() => vi.fn(() => ""));

vi.mock("node:child_process", () => ({
  execFileSync: execFileSyncMock,
}));

import {
  LocalDbGuardError,
  assertIso8601Timestamp,
  assertLocalDatabaseUrl,
  assertUuid,
  buildSanitizedPgEnv,
  execPsql,
} from "../../scripts/local-db-guard.mjs";

describe("local-db-guard", () => {
  it("accepts loopback hosts and sslmode disable", () => {
    expect(
      assertLocalDatabaseUrl("postgresql://127.0.0.1:5432/db"),
    ).toBe("postgresql://127.0.0.1:5432/db");
    expect(assertLocalDatabaseUrl("postgresql://localhost/db")).toBe(
      "postgresql://localhost/db",
    );
    expect(assertLocalDatabaseUrl("postgresql://[::1]:5432/db")).toBe(
      "postgresql://[::1]:5432/db",
    );
    expect(
      assertLocalDatabaseUrl("postgresql://127.0.0.1:5432/db?sslmode=disable"),
    ).toBe("postgresql://127.0.0.1:5432/db?sslmode=disable");
  });

  it("accepts a single @ with local credentials unchanged", () => {
    expect(
      assertLocalDatabaseUrl(
        "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
      ),
    ).toBe("postgresql://postgres:postgres@127.0.0.1:54322/postgres");
  });

  it("refuses non-loopback hosts", () => {
    expect(() =>
      assertLocalDatabaseUrl("postgresql://example.com:5432/db"),
    ).toThrow(LocalDbGuardError);
  });

  it("refuses unparsable urls", () => {
    expect(() => assertLocalDatabaseUrl("not-a-url")).toThrow(LocalDbGuardError);
  });

  it("refuses empty host", () => {
    expect(() => assertLocalDatabaseUrl("postgresql:///postgres")).toThrow(
      LocalDbGuardError,
    );
  });

  it("refuses multi-host authority", () => {
    expect(() =>
      assertLocalDatabaseUrl("postgresql://127.0.0.1,127.0.0.2/postgres"),
    ).toThrow(LocalDbGuardError);
  });

  it("refuses more than one @ in authority", () => {
    const evilHost = ["evil", "example"].join(".");
    expect(() =>
      assertLocalDatabaseUrl(
        `postgresql://u:p@${evilHost}:5432@127.0.0.1/db`,
      ),
    ).toThrow(LocalDbGuardError);
  });

  it("refuses quoted database url (guard stays strict)", () => {
    expect(() =>
      assertLocalDatabaseUrl(
        '"postgresql://127.0.0.1:54322/postgres"',
      ),
    ).toThrow(LocalDbGuardError);
    expect(() =>
      assertLocalDatabaseUrl(
        "'postgresql://127.0.0.1:54322/postgres'",
      ),
    ).toThrow(LocalDbGuardError);
  });

  it("refuses unix socket style paths", () => {
    expect(() =>
      assertLocalDatabaseUrl("postgresql://%2Fvar%2Frun/postgres"),
    ).toThrow(LocalDbGuardError);
  });

  it("refuses libpq host override query params in any casing", () => {
    for (const url of [
      "postgresql://127.0.0.1/db?host=127.0.0.2",
      "postgresql://127.0.0.1/db?HOST=127.0.0.2",
      "postgresql://127.0.0.1/db?hostaddr=127.0.0.2",
      "postgresql://127.0.0.1/db?HostAddr=127.0.0.2",
    ]) {
      expect(() => assertLocalDatabaseUrl(url)).toThrow(LocalDbGuardError);
    }
  });

  it("refuses service and options query params", () => {
    expect(() =>
      assertLocalDatabaseUrl("postgresql://127.0.0.1/db?service=fake"),
    ).toThrow(LocalDbGuardError);
    expect(() =>
      assertLocalDatabaseUrl("postgresql://127.0.0.1/db?options=-c%20bad"),
    ).toThrow(LocalDbGuardError);
  });

  it("strips PGHOST and PGHOSTADDR from spawned env", () => {
    const env = buildSanitizedPgEnv({
      ...process.env,
      PGHOST: "evil.example",
      PGHOSTADDR: "203.0.113.1",
      PGSERVICE: "remote",
      PGSERVICEFILE: "/tmp/pg_service.conf",
      PGPASSFILE: "/tmp/pass",
      PGOPTIONS: "-c bad=1",
      PGPORT: "5432",
      PGDATABASE: "postgres",
      PGUSER: "postgres",
      PATH: "/usr/bin",
    });
    expect(env.PGHOST).toBeUndefined();
    expect(env.PGHOSTADDR).toBeUndefined();
    expect(env.PGSERVICE).toBeUndefined();
    expect(env.PGSERVICEFILE).toBeUndefined();
    expect(env.PGPASSFILE).toBeUndefined();
    expect(env.PGOPTIONS).toBeUndefined();
    expect(env.PGPORT).toBe("5432");
    expect(env.PGDATABASE).toBe("postgres");
    expect(env.PGUSER).toBe("postgres");
  });

  it("refuses non-uuid psql variables", () => {
    expect(() => assertUuid("not-a-uuid")).toThrow(LocalDbGuardError);
    expect(assertUuid("a0000001-0001-4001-8001-000000000001")).toBe(
      "a0000001-0001-4001-8001-000000000001",
    );
  });

  it("accepts ISO 8601 UTC timestamps from toISOString", () => {
    const ts = "2026-12-15T08:00:00.000Z";
    expect(assertIso8601Timestamp(ts)).toBe(ts);
    expect(() => assertIso8601Timestamp("2026-12-15 08:00:00")).toThrow(
      LocalDbGuardError,
    );
  });

  it("refuses carriage return in database url", () => {
    expect(() =>
      assertLocalDatabaseUrl("postgresql://127.0.0.1\r/db"),
    ).toThrow(LocalDbGuardError);
  });

  it.each([
    "postgresql://127.0.0.1#@example.invalid/db",
    "postgresql://127.0.0.1\t#@example.invalid/db",
    `postgresql://127.0.0.1
@evil.example/x`,
    `postgresql://127.0.0.1@${["evil", "example"].join(".")}/x`,
    "postgresql://127.0.0.1/db?passfile=x",
    "postgresql://127.0.0.1/db?ho%73t=x",
    "postgresql://127.0.0.1/db?=x",
    "postgresql://127.0.0.1/db?&host=x",
  ])("refuses parser-differential vector", (url) => {
    expect(() => assertLocalDatabaseUrl(url)).toThrow(LocalDbGuardError);
  });

  describe("execPsql", () => {
    beforeEach(() => {
      execFileSyncMock.mockClear();
    });

    it("invokes psql via execFileSync with stdin sql and guarded url last", () => {
      const dbUrl = "postgresql://127.0.0.1:5432/postgres";
      const sql = "SELECT 1;";
      execPsql(dbUrl, sql, { id: "a0000001-0001-4001-8001-000000000001" });
      expect(execFileSyncMock).toHaveBeenCalledTimes(1);
      expect(execFileSyncMock).toHaveBeenCalledWith(
        "psql",
        [
          "-X",
          "-q",
          "-A",
          "-t",
          "-v",
          "ON_ERROR_STOP=1",
          "-v",
          "id=a0000001-0001-4001-8001-000000000001",
          "-f",
          "-",
          dbUrl,
        ],
        expect.objectContaining({ encoding: "utf8", input: sql }),
      );
      const lastCall = execFileSyncMock.mock.calls.at(-1) as
        | [string, string[], Record<string, unknown>]
        | undefined;
      expect(lastCall?.[2]).toBeDefined();
      expect("shell" in (lastCall?.[2] ?? {})).toBe(false);
    });

    it("rejects invalid psql variable names", () => {
      const dbUrl = "postgresql://127.0.0.1:5432/postgres";
      expect(() =>
        execPsql(dbUrl, "select 1;", { "bad-name": "x" }),
      ).toThrow(LocalDbGuardError);
    });

    it("rejects psql variable values containing newlines", () => {
      const dbUrl = "postgresql://127.0.0.1:5432/postgres";
      expect(() =>
        execPsql(dbUrl, "select 1;", { ids: "a\nb" }),
      ).toThrow(LocalDbGuardError);
    });
  });
});