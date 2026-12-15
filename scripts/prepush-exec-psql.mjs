#!/usr/bin/env node
/**
 * Guarded psql for prepush-gate: argv-only, stdin SQL, sanitized PG* env.
 * @see scripts/local-db-guard.mjs
 */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

import {
  assertLocalDatabaseUrl,
  buildSanitizedPgEnv,
} from "./local-db-guard.mjs";

const TAP_FAIL_RE = [
  /^not ok /m,
  /# Looks like you failed/m,
  /planned \d+ tests? but (?:ran|entered) \d+/i,
];

function usage() {
  process.stderr.write(
    "usage: prepush-exec-psql.mjs [--tap] <dbUrl> <sqlFile|->\n",
  );
}

const tapMode = process.argv[2] === "--tap";
const argOffset = tapMode ? 1 : 0;
const dbUrl = process.argv[2 + argOffset];
const sqlPath = process.argv[3 + argOffset];

if (!dbUrl || !sqlPath) {
  usage();
  process.exit(2);
}

const sql =
  sqlPath === "-"
    ? readFileSync(0, "utf8")
    : readFileSync(sqlPath, "utf8");

assertLocalDatabaseUrl(dbUrl);

const env = buildSanitizedPgEnv();
const argv = [
  "-X",
  "-q",
  "-A",
  "-t",
  "-v",
  "ON_ERROR_STOP=1",
  "-f",
  "-",
  dbUrl,
];

let stdout = "";
let stderr = "";
let status = 0;

try {
  stdout = execFileSync("psql", argv, { encoding: "utf8", env, input: sql });
} catch (err) {
  const e = err;
  status = typeof e.status === "number" ? e.status : 1;
  stdout = e.stdout?.toString() ?? "";
  stderr = e.stderr?.toString() ?? "";
}

const combined = `${stdout}\n${stderr}`;
process.stdout.write(stdout);
if (stderr) {
  process.stderr.write(stderr);
}

if (status !== 0) {
  process.exit(status);
}

if (tapMode) {
  for (const re of TAP_FAIL_RE) {
    if (re.test(combined)) {
      process.stderr.write(
        `prepush-exec-psql: TAP failure matched ${re}\n`,
      );
      process.exit(1);
    }
  }
}