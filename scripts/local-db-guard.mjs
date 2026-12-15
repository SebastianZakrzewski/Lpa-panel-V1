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
 * @param {string} raw
 */
function assertNoParserDifferentialChars(raw) {
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code === 0x23 /* # */) {
      throw new LocalDbGuardError("fragment (#) is not allowed in database url");
    }
    if (code <= 0x20 || code === 0x7f) {
      throw new LocalDbGuardError(
        "control characters and whitespace are not allowed in database url",
      );
    }
  }
}

/**
 * @param {string} authority
 */
function deriveLibpqHostname(authority) {
  const hostPart = authority.includes("@")
    ? authority.slice(authority.lastIndexOf("@") + 1)
    : authority;
  if (hostPart.startsWith("[")) {
    const end = hostPart.indexOf("]");
    if (end === -1) {
      throw new LocalDbGuardError("invalid IPv6 authority");
    }
    return hostPart.slice(1, end).toLowerCase();
  }
  const colon = hostPart.lastIndexOf(":");
  if (colon > 0 && /^\d+$/.test(hostPart.slice(colon + 1))) {
    return hostPart.slice(0, colon).toLowerCase();
  }
  return hostPart.toLowerCase();
}

/**
 * @param {string} whatwgHostname from URL.hostname (may be bracketed IPv6)
 */
function normalizeWhatwgHostname(whatwgHostname) {
  let hostname = whatwgHostname;
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    hostname = hostname.slice(1, -1);
  }
  return hostname.toLowerCase();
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

  assertNoParserDifferentialChars(dbUrl);

  const authorityMatch = dbUrl.match(/^postgres(?:ql)?:\/\/([^/?]*)/i);
  if (!authorityMatch) {
    throw new LocalDbGuardError("unparsable database url");
  }
  const rawAuthority = authorityMatch[1];
  const atCount = (rawAuthority.match(/@/g) ?? []).length;
  if (atCount > 1) {
    throw new LocalDbGuardError("multiple @ in authority is not allowed");
  }
  if (rawAuthority.includes("%")) {
    throw new LocalDbGuardError("percent-encoded authority is not allowed");
  }
  if (rawAuthority.includes(",")) {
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

  const libpqHost = deriveLibpqHostname(rawAuthority);
  const normalizedWhatwg = normalizeWhatwgHostname(parsed.hostname);
  if (libpqHost !== normalizedWhatwg) {
    throw new LocalDbGuardError(
      "libpq host does not match validated loopback host",
    );
  }

  if (!LOOPBACK_HOSTS.has(hostname)) {
    throw new LocalDbGuardError("host must be 127.0.0.1, localhost, or ::1");
  }

  for (const key of parsed.searchParams.keys()) {
    if (key === "") {
      throw new LocalDbGuardError("empty query parameter name is not allowed");
    }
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

const ISO_8601_UTC_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const PSQL_VAR_NAME_RE = /^[a-z_][a-z0-9_]*$/;

/**
 * @param {string} value `Date#toISOString()` shape only
 */
export function assertIso8601Timestamp(value) {
  if (typeof value !== "string" || !ISO_8601_UTC_RE.test(value)) {
    throw new LocalDbGuardError(
      "timestamp must be ISO 8601 UTC (toISOString)",
    );
  }
  return value;
}

/**
 * @param {string} name
 * @param {string} value
 */
function assertPsqlVariable(name, value) {
  if (!PSQL_VAR_NAME_RE.test(name)) {
    throw new LocalDbGuardError(`invalid psql variable name: ${name}`);
  }
  if (typeof value !== "string") {
    throw new LocalDbGuardError(`psql variable ${name} must be a string`);
  }
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code === 0 || code <= 0x1f || code === 0x7f) {
      throw new LocalDbGuardError(
        `psql variable ${name} contains forbidden control characters`,
      );
    }
  }
}

/**
 * @param {string} dbUrl
 * @param {string} sql read from stdin so psql interpolates :'var'
 * @param {Record<string, string>} [vars]
 * @param {{ env?: NodeJS.ProcessEnv, encoding?: BufferEncoding }} [options]
 */
export function execPsql(dbUrl, sql, vars = {}, options = {}) {
  assertLocalDatabaseUrl(dbUrl);
  if (typeof sql !== "string") {
    throw new LocalDbGuardError("sql must be a string");
  }
  const varArgv = [];
  for (const [name, value] of Object.entries(vars)) {
    assertPsqlVariable(name, value);
    varArgv.push("-v", `${name}=${value}`);
  }
  const env = buildSanitizedPgEnv(options.env ?? process.env);
  const encoding = options.encoding ?? "utf8";
  const argv = [
    "-X",
    "-q",
    "-A",
    "-t",
    "-v",
    "ON_ERROR_STOP=1",
    ...varArgv,
    "-f",
    "-",
    dbUrl,
  ];
  return execFileSync("psql", argv, { encoding, env, input: sql });
}