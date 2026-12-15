import { execFileSync } from "node:child_process";

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);

/**
 * @param {string} urlString
 * @returns {string} normalized connection URL
 */
export function assertLoopbackDatabaseUrl(urlString) {
  if (typeof urlString !== "string" || urlString.trim() === "") {
    throw new Error("DATABASE_URL must be a non-empty string");
  }
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    throw new Error("DATABASE_URL is not a valid URL");
  }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error("DATABASE_URL must use postgres or postgresql scheme");
  }
  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (!LOOPBACK_HOSTS.has(host)) {
    throw new Error(
      `DATABASE_URL host "${host}" is not loopback-only (127.0.0.1, localhost, ::1)`,
    );
  }
  return urlString;
}

/**
 * @param {string} databaseUrl
 * @param {string} sql
 */
export function execPsqlSql(databaseUrl, sql) {
  const url = assertLoopbackDatabaseUrl(databaseUrl);
  execFileSync("psql", [url, "-v", "ON_ERROR_STOP=1", "-c", sql], {
    stdio: "pipe",
  });
}

/**
 * @param {string} databaseUrl
 * @param {string[]} psqlArgs arguments after the connection URL
 * @param {import("node:child_process").ExecFileSyncOptions} [options]
 * @returns {string | Buffer}
 */
export function execPsql(databaseUrl, psqlArgs, options) {
  const url = assertLoopbackDatabaseUrl(databaseUrl);
  return execFileSync("psql", [url, ...psqlArgs], options);
}