import { beforeEach, describe, expect, it, vi } from "vitest";

const execFileSyncMock = vi.hoisted(() => vi.fn(() => ""));

vi.mock("node:child_process", () => ({
  execFileSync: execFileSyncMock,
}));

import {
  LocalDbGuardError,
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

  it("refuses carriage return in database url", () => {
    expect(() =>
      assertLocalDatabaseUrl("postgresql://127.0.0.1\r#@example.invalid/db"),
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

    it("invokes psql via execFileSync with -X and the guarded url as argv entries", () => {
      const dbUrl = "postgresql://127.0.0.1:5432/postgres";
      execPsql(dbUrl, ["-At", "-c", "select 1"]);
      expect(execFileSyncMock).toHaveBeenCalledTimes(1);
      expect(execFileSyncMock).toHaveBeenCalledWith(
        "psql",
        ["-X", "-At", "-c", "select 1", dbUrl],
        expect.objectContaining({ encoding: "utf8" }),
      );
    });
  });
});