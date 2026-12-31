/**
 * Dev-only M10 mail preview — writes HTML to stdout and optional file.
 * Not wired to any route; safe for local/architect test sends.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { renderM10Backlog2026DigestMail } from "../lib/mail/templates/m10-backlog-2026-digest";

if (process.env.NODE_ENV === "production") {
  console.error("preview-m10-email is disabled in production");
  process.exit(1);
}

const siteUrl = process.env.PREVIEW_SITE_URL ?? "https://panel.example.com";
const { html, text, subject } = renderM10Backlog2026DigestMail({
  siteUrl,
  firstName: "Jan",
  missingMonthIsos: ["2026-01-01", "2026-03-01", "2026-11-01"],
});

const outDir = join(process.cwd(), ".tmp");
mkdirSync(outDir, { recursive: true });
const htmlPath = join(outDir, "m10-backlog-2026-digest-preview.html");
writeFileSync(htmlPath, html, "utf8");

console.log(subject);
console.log("--- text ---");
console.log(text);
console.log("--- html file ---");
console.log(htmlPath);