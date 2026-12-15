import { execSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("nightly backup secret handling (E05-REQ-82, 68)", () => {
  it("refuses when public recipient key is missing (E05-REQ-68)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "lpa-backup-no-pub-"));
    expect(() =>
      execSync(`bash scripts/nightly-backup/require-backup-recipient.sh`, {
        cwd: ROOT,
        env: { ...process.env, NIGHTLY_BACKUP_PUBKEY_PATH: path.join(dir, "missing.pub") },
        encoding: "utf8",
        stdio: "pipe",
      }),
    ).toThrow();
  });

  it("dry-run does not echo secret env values", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "lpa-backup-dry-"));
    const pubkey = path.join(dir, "backup-recipient.pub");
    writeFileSync(pubkey, "# test pubkey placeholder\n");

    const secrets = {
      BACKUP_DRY_RUN: "1",
      NIGHTLY_BACKUP_PUBKEY_PATH: pubkey,
      BACKUP_DATABASE_URL: "postgresql://lpa_backup_dump:ultra_secret_pw@db.example.com:5432/postgres",
      BACKUP_SUPABASE_URL: "https://placeholder.supabase.co",
      BACKUP_SUPABASE_ANON_KEY: "anon_ultra_secret_key_value",
      BACKUP_AUTH_EMAIL: "backup@example.com",
      BACKUP_AUTH_PASSWORD: "backup_ultra_secret_password",
      N8N_WATCHER_WEBHOOK_URL: "https://n8n.example.com/webhook/ultra_secret_token",
      R2_ENDPOINT: "https://r2.example.com",
      R2_BUCKET_NAME: "placeholder-bucket",
      R2_ACCESS_KEY_ID: "r2_access_ultra_secret",
      R2_SECRET_ACCESS_KEY: "r2_secret_ultra_secret_value",
    };

    const output = execSync("bash scripts/nightly-backup/run-backup.sh", {
      cwd: ROOT,
      env: { ...process.env, ...secrets },
      encoding: "utf8",
    });

    const needles = [
      "ultra_secret_pw",
      "anon_ultra_secret_key_value",
      "backup_ultra_secret_password",
      "ultra_secret_token",
      "r2_access_ultra_secret",
      "r2_secret_ultra_secret_value",
    ];
    for (const needle of needles) {
      expect(output.includes(needle)).toBe(false);
    }
  });
});