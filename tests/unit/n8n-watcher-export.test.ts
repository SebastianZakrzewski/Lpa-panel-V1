import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { NIGHTLY_BACKUP_JOB_NAME, REMINDER_CRON_JOB_NAME } from "@/lib/n8n/watcher-ping";

const EXPORT_PATH = path.resolve(
  import.meta.dirname,
  "../../ops/n8n/lpa-watcher-workflow.json",
);

describe("n8n watcher export (E05-REQ-76..80)", () => {
  const raw = readFileSync(EXPORT_PATH, "utf8");
  const parsed = JSON.parse(raw) as { nodes?: unknown[] };

  it("names both job pings", () => {
    expect(raw).toContain(REMINDER_CRON_JOB_NAME);
    expect(raw).toContain(NIGHTLY_BACKUP_JOB_NAME);
  });

  it("documents stale thresholds and weekly alive without secrets", () => {
    expect(raw).toMatch(/2\s*hours?/i);
    expect(raw).toMatch(/26\s*hours?/i);
    expect(raw).toMatch(/weekly/i);
    expect(raw).not.toMatch(/https?:\/\//);
    expect(parsed.nodes).toBeDefined();
  });
});