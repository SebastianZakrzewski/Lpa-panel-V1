import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const baselinePath = join(
  root,
  "supabase/migrations/20251214060000_lpa_baseline.sql",
);
const baselineSql = readFileSync(baselinePath, "utf8");

const match = baselineSql.match(
  /CREATE OR REPLACE FUNCTION lpa\.handle_new_lpa_user\(\)[\s\S]*?AS \$function\$(?<body>[\s\S]*?)\$function\$/m,
);
if (!match?.groups?.body) {
  console.error("verify-handle-new-lpa-user: could not parse baseline function body");
  process.exit(1);
}

const expectedHash = createHash("sha256").update(match.groups.body).digest("hex");

const dbUrl =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

const actualProsrc = execSync(
  `psql "${dbUrl}" -At -c "SELECT prosrc FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'lpa' AND p.proname = 'handle_new_lpa_user';"`,
  { encoding: "utf8" },
).trim();

const actualHash = createHash("sha256").update(actualProsrc).digest("hex");

if (actualHash !== expectedHash) {
  console.error(
    `handle_new_lpa_user body changed (expected sha256 ${expectedHash}, got ${actualHash})`,
  );
  process.exit(1);
}

console.log("verify-handle-new-lpa-user: unchanged");