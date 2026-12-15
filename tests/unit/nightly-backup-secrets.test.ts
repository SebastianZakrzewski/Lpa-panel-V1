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
      BACKUP_DATABASE_URL: "postgresql://lpa_backup_dump@127.0.0.1:5432/postgres",
      BACKUP_DATABASE_PASSWORD: "dry-run-db-password-placeholder",
      BACKUP_SUPABASE_URL: "https://placeholder.supabase.co",
      BACKUP_SUPABASE_ANON_KEY: "dry-run-anon-key-placeholder",
      BACKUP_AUTH_EMAIL: "backup@example.com",
      BACKUP_AUTH_PASSWORD: "dry-run-auth-password-placeholder",
      N8N_WATCHER_WEBHOOK_URL: "https://placeholder.invalid/webhook/dry-run-token",
      R2_ENDPOINT: "https://r2.example.invalid",
      R2_BUCKET_NAME: "placeholder-bucket",
      R2_ACCESS_KEY_ID: "dry-run-r2-access-placeholder",
      R2_SECRET_ACCESS_KEY: "dry-run-r2-secret-placeholder",
    };

    const output = execSync("bash scripts/nightly-backup/run-backup.sh", {
      cwd: ROOT,
      env: { ...process.env, ...secrets },
      encoding: "utf8",
    });

    const needles = [
      "dry-run-db-password-placeholder",
      "dry-run-anon-key-placeholder",
      "dry-run-auth-password-placeholder",
      "dry-run-token",
      "dry-run-r2-access-placeholder",
      "dry-run-r2-secret-placeholder",
    ];
    for (const needle of needles) {
      expect(output.includes(needle)).toBe(false);
    }
    expect(secrets.BACKUP_DATABASE_URL).not.toMatch(/:[^@/]+@/);
  });
});