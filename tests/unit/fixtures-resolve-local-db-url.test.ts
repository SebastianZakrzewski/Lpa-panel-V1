import { afterEach, describe, expect, it } from "vitest";

import { assertLocalDatabaseUrl } from "../../scripts/local-db-guard.mjs";
import { resolveLocalDatabaseUrl } from "../support/fixtures";

const LOCAL_URL = "postgresql://127.0.0.1:54322/postgres";

describe("resolveLocalDatabaseUrl", () => {
  const envKeys = ["DB_URL", "DATABASE_URL"] as const;
  const prior: Partial<Record<(typeof envKeys)[number], string | undefined>> =
    {};

  afterEach(() => {
    for (const key of envKeys) {
      if (prior[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = prior[key];
      }
    }
  });

  it("strips wrapping quotes from DB_URL before guard validation", () => {
    for (const key of envKeys) {
      prior[key] = process.env[key];
    }
    delete process.env.DATABASE_URL;
    process.env.DB_URL = `"${LOCAL_URL}"`;
    const resolved = resolveLocalDatabaseUrl();
    expect(resolved).toBe(LOCAL_URL);
    expect(assertLocalDatabaseUrl(resolved)).toBe(LOCAL_URL);

    process.env.DB_URL = `'${LOCAL_URL}'`;
    const resolvedSingle = resolveLocalDatabaseUrl();
    expect(resolvedSingle).toBe(LOCAL_URL);
    expect(assertLocalDatabaseUrl(resolvedSingle)).toBe(LOCAL_URL);
  });
});