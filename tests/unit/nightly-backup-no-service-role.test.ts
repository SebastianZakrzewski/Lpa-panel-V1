import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const FORBIDDEN = "SUPABASE_SERVICE_ROLE_KEY";

function walkFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkFiles(full, acc);
    } else if (
      full.endsWith(".yml") ||
      full.endsWith(".yaml") ||
      full.endsWith(".sh") ||
      full.endsWith(".mjs")
    ) {
      acc.push(full);
    }
  }
  return acc;
}

describe("nightly backup boundary (E05-REQ-61)", () => {
  it("does not reference SUPABASE_SERVICE_ROLE_KEY in backup workflow or scripts", () => {
    const targets = [
      path.join(ROOT, ".github/workflows/nightly-backup.yml"),
      path.join(ROOT, "scripts/nightly-backup"),
    ];
    const files = targets.flatMap((t) => (t.endsWith("nightly-backup") ? walkFiles(t) : [t]));
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      expect(text.includes(FORBIDDEN), file).toBe(false);
    }
  });
});