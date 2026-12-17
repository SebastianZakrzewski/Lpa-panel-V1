/**
 * One-shot generator: GUS Słownik JST (TERYT) -> E08-11 county seed migration SQL.
 * Source: public gov.pl attachment (Słownik_JST_2026). Run locally only; output is committed.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");

/** WK prefix (TERYT) -> lpa.voivodeships.code (E08-02 seed). */
const WK_TO_VOIVODESHIP = {
  "02": "dolnoslaskie",
  "04": "kujawsko_pomorskie",
  "06": "lubelskie",
  "08": "lubuskie",
  "10": "lodzkie",
  "12": "malopolskie",
  "14": "mazowieckie",
  "16": "opolskie",
  "18": "podkarpackie",
  "20": "podlaskie",
  "22": "pomorskie",
  "24": "slaskie",
  "26": "swietokrzyskie",
  "28": "warminsko_mazurskie",
  "30": "wielkopolskie",
  "32": "zachodniopomorskie",
};

const POLISH_ASCII = new Map(
  Object.entries({
    ą: "a",
    ć: "c",
    ę: "e",
    ł: "l",
    ń: "n",
    ó: "o",
    ś: "s",
    ź: "z",
    ż: "z",
    Ą: "a",
    Ć: "c",
    Ę: "e",
    Ł: "l",
    Ń: "n",
    Ó: "o",
    Ś: "s",
    Ź: "z",
    Ż: "z",
  }),
);

export function toAsciiSlug(value) {
  let out = "";
  for (const ch of value.normalize("NFC")) {
    if (POLISH_ASCII.has(ch)) {
      out += POLISH_ASCII.get(ch);
      continue;
    }
    const lower = ch.toLowerCase();
    if (lower >= "a" && lower <= "z") {
      out += lower;
      continue;
    }
    if (ch >= "0" && ch <= "9") {
      out += ch;
      continue;
    }
    if (ch === " " || ch === "-" || ch === ".") {
      out += "_";
      continue;
    }
  }
  return out.replace(/_+/g, "_").replace(/^_|_$/g, "");
}

function displayNameForCity(rawName) {
  const trimmed = rawName.trim();
  const mSt = /^m\.\s*st\.\s+/i;
  if (mSt.test(trimmed)) {
    return trimmed.replace(mSt, "").trim();
  }
  return trimmed;
}

function countyLabel(rawName, typ) {
  if (typ === "Powiat") {
    return `powiat ${rawName}`;
  }
  return displayNameForCity(rawName);
}

function countyCode(rawName, typ) {
  if (typ === "Powiat") {
    return toAsciiSlug(rawName);
  }
  return toAsciiSlug(displayNameForCity(rawName));
}

function parseJstLines(text) {
  const lines = text.split(/\r?\n/);
  const rows = [];
  for (const line of lines) {
    if (!line.trim() || line.startsWith("Słownik") || line.startsWith("Nazwa WK")) {
      continue;
    }
    if (line.endsWith("Województwo")) {
      continue;
    }
    let typ;
    if (line.endsWith("Powiat")) {
      typ = "Powiat";
    } else if (line.endsWith("Miasto na prawach powiatu")) {
      typ = "Miasto na prawach powiatu";
    } else {
      continue;
    }
    const withoutTyp = line.slice(0, line.length - typ.length).trim();
    const match = withoutTyp.match(/^(.+?)\s+(\d{2})\s+\d{2}\s+\d{2}\s+\d\s+\d\s+(\d{7})/);
    if (!match) {
      throw new Error(`Unparsed JST line: ${line}`);
    }
    const [, rawName, wk] = match;
    const voivodeshipCode = WK_TO_VOIVODESHIP[wk];
    if (!voivodeshipCode) {
      throw new Error(`Unknown WK ${wk} for ${rawName}`);
    }
    rows.push({
      voivodeshipCode,
      code: countyCode(rawName, typ),
      label: countyLabel(rawName, typ),
    });
  }
  return rows;
}

function sqlEscape(value) {
  return value.replace(/'/g, "''");
}

function buildMigration(rows) {
  const header = `-- E08.11: GUS TERYT powiat seed (public geographic names only).
-- Rollback (manual): DELETE FROM lpa.counties WHERE true; or selective DELETE if facilities reference rows.
-- Idempotent re-run: ON CONFLICT DO NOTHING.

`;

  const values = rows.map(
    (r) =>
      `  ('${sqlEscape(r.voivodeshipCode)}', '${sqlEscape(r.code)}', '${sqlEscape(r.label)}')`,
  );

  const body = `INSERT INTO lpa.counties (voivodeship_code, code, label)
VALUES
${values.join(",\n")}
ON CONFLICT (voivodeship_code, code) DO NOTHING;
`;

  return header + body;
}

function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error("Usage: node scripts/generate-e08-11-county-seed.mjs <slownik-jst.txt>");
    process.exit(1);
  }
  const text = readFileSync(inputPath, "utf8");
  const rows = parseJstLines(text);
  const byVoiv = new Map();
  for (const r of rows) {
    byVoiv.set(r.voivodeshipCode, (byVoiv.get(r.voivodeshipCode) ?? 0) + 1);
  }
  if (byVoiv.size !== 16) {
    throw new Error(`Expected 16 voivodeships with counties, got ${byVoiv.size}`);
  }
  if (rows.length !== 380) {
    throw new Error(`Expected 380 counties, got ${rows.length}`);
  }
  const outPath = path.join(
    repoRoot,
    "supabase/migrations/20251216160000_e08_11_county_seed.sql",
  );
  writeFileSync(outPath, buildMigration(rows), "utf8");
  console.log(`Wrote ${rows.length} counties to ${outPath}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}