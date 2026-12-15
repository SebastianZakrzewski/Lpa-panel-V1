import { execFileSync } from "node:child_process";

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);
const STRIPPED_PG_ENV_KEYS = [
  "PGHOST",
  "PGHOSTADDR",
  "PGSERVICE",
  "PGSERVICEFILE",
  "PGPASSFILE",
  "PGOPTIONS",
];

export class LocalDbGuardError extends Error {
  constructor(message) {
    super(message);
    this.name = "LocalDbGuardError";
  }
}

/**
 * Fail-closed: only loopback postgres URLs with optional sslmode query param.
 * @param {string} dbUrl
 * @returns {string} the same URL when allowed
 */
export function assertLocalDatabaseUrl(dbUrl) {
  if (typeof dbUrl !== "string" || dbUrl.trim() === "") {
    throw new LocalDbGuardError("empty database url");
  }

  const authorityMatch = dbUrl.match(/^postgres(?:ql)?:\/\/([^/?#]*)/i);
  if (authorityMatch?.[1]?.includes("%")) {
    throw new LocalDbGuardError("percent-encoded authority is not allowed");
  }
  if (authorityMatch?.[1]?.includes(",")) {
    throw new LocalDbGuardError("multi-host authority is not allowed");
  }

  let parsed;
  try {
    parsed = new URL(dbUrl);
  } catch {
    throw new LocalDbGuardError("unparsable database url");
  }

  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new LocalDbGuardError("scheme must be postgres or postgresql");
  }

  let hostname = parsed.hostname;
  if (!hostname) {
    throw new LocalDbGuardError("empty host is not allowed");
  }

  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    hostname = hostname.slice(1, -1);
  }

  if (hostname !== hostname.toLowerCase()) {
    throw new LocalDbGuardError("host must be lowercase loopback");
  }

  if (hostname.endsWith(".")) {
    throw new LocalDbGuardError("trailing-dot host is not allowed");
  }

  if (!LOOPBACK_HOSTS.has(hostname)) {
    throw new LocalDbGuardError("host must be 127.0.0.1, localhost, or ::1");
  }

  for (const key of parsed.searchParams.keys()) {
    if (key.toLowerCase() !== "sslmode") {
      throw new LocalDbGuardError(`forbidden query parameter: ${key}`);
    }
  }

  if (parsed.pathname.startsWith("//") || parsed.pathname.includes("%")) {
    throw new LocalDbGuardError("unix socket paths are not allowed");
  }

  return dbUrl;
}

/** @param {NodeJS.ProcessEnv} [baseEnv] */
export function buildSanitizedPgEnv(baseEnv = process.env) {
  const env = { ...baseEnv };
  for (const key of STRIPPED_PG_ENV_KEYS) {
    delete env[key];
  }
  return env;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * @param {string} value
 */
export function assertUuid(value) {
  if (typeof value !== "string" || !UUID_RE.test(value)) {
    throw new LocalDbGuardError("identifier must be a UUID");
  }
  return value.toLowerCase();
}

/**
 * @param {string} dbUrl
 * @param {string[]} psqlArgs arguments before the connection URL (URL is always last argv entry)
 * @param {{ env?: NodeJS.ProcessEnv, encoding?: BufferEncoding }} [options]
 */
export function execPsql(dbUrl, psqlArgs, options = {}) {
  assertLocalDatabaseUrl(dbUrl);
  const env = buildSanitizedPgEnv(options.env ?? process.env);
  const encoding = options.encoding ?? "utf8";
  return execFileSync("psql", [...psqlArgs, dbUrl], { encoding, env });
}