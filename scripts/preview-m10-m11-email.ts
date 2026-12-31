/**
 * Dev-only M10/M11 mail previews — writes HTML files under .tmp/.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { renderM10Backlog2026DigestMail } from "../lib/mail/templates/m10-backlog-2026-digest";
import { renderM11Backlog2026CompleteMail } from "../lib/mail/templates/m11-backlog-2026-complete";

if (process.env.NODE_ENV === "production") {
  console.error("preview-m10-m11-email is disabled in production");
  process.exit(1);
}

const siteUrl = process.env.PREVIEW_SITE_URL ?? "https://panel.example.com";
const outDir = join(process.cwd(), ".tmp");
mkdirSync(outDir, { recursive: true });

const m10 = renderM10Backlog2026DigestMail({
  siteUrl,
  firstName: "Jan",
  missingMonthIsos: ["2026-01-01", "2026-03-01", "2026-11-01"],
});
const m10Path = join(outDir, "m10-backlog-2026-digest-preview.html");
writeFileSync(m10Path, m10.html, "utf8");

const m11 = renderM11Backlog2026CompleteMail({ siteUrl, firstName: "Jan" });
const m11Path = join(outDir, "m11-backlog-2026-complete-preview.html");
writeFileSync(m11Path, m11.html, "utf8");

console.log("M10:", m10.subject);
console.log(m10Path);
console.log("M11:", m11.subject);
console.log(m11Path);