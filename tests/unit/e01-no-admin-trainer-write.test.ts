import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/** E01.1 own-profile repository; E01.2 adds no trainers writes. */
const ALLOWED_TRAINER_TABLE_TOUCHES = new Set([
  "features/account/repositories/trainer-profile-repository.ts",
  "features/admin/repositories/admin-matrix-repository.ts",
  "features/report/repositories/monthly-reports-repository.ts",
  "app/api/cron/notices/repositories/cron-trainer-reporting-repository.ts",
  "app/api/cron/notices/send-report-submitted-mail.ts",
  "app/api/cron/notices/send-onboarding-emails-once.ts",
]);

function listTrainerTouches(): string[] {
  const raw = execSync(`git grep -l '.from("trainers")' -- features app || true`, {
    encoding: "utf8",
  }).trim();
  if (!raw) {
    return [];
  }
  return raw.split("\n").filter(Boolean);
}

describe("E01-REQ-94 — no admin trainer profile write in app", () => {
  it("touches lpa.trainers only from the own-profile save path", () => {
    const touches = listTrainerTouches();
    expect(touches.sort()).toEqual([...ALLOWED_TRAINER_TABLE_TOUCHES].sort());
  });

  it("updates avatar_object_key only on the signed-in trainer row (W4)", () => {
    const repo = readFileSync(
      "features/account/repositories/trainer-profile-repository.ts",
      "utf8",
    );
    expect(repo).toContain("writeOwnTrainerAvatar");
    expect(repo).toMatch(
      /avatar_object_key[\s\S]*\.update\(\{ avatar_object_key: objectKey \}\)[\s\S]*\.eq\("id", userId\)/,
    );
  });

  it("does not reference admin role checks around trainer writes", () => {
    const paths = execSync(`git grep -l 'from\\("trainers"\\)' -- features app || true`, {
      encoding: "utf8",
    })
      .trim()
      .split("\n")
      .filter(Boolean);

    for (const path of paths) {
      const content = readFileSync(path, "utf8");
      expect(content).not.toMatch(/\bis_admin\b/);
      expect(content).not.toMatch(/role\s*===\s*["']admin["']/);
    }
  });
});