import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const WORKFLOW = path.join(ROOT, ".github/workflows/nightly-backup.yml");

describe("nightly-backup workflow (E05-REQ-57, 73)", () => {
  const yaml = readFileSync(WORKFLOW, "utf8");

  it("runs on schedule and workflow_dispatch only", () => {
    expect(yaml).toMatch(/schedule:/);
    expect(yaml).toMatch(/workflow_dispatch:/);
    expect(yaml).not.toMatch(/pull_request:/);
    expect(yaml).not.toMatch(/upload-artifact/);
  });

  it("uses read-only permissions and environment protection", () => {
    expect(yaml).toMatch(/permissions:\s*\n\s*contents: read/);
    expect(yaml).toMatch(/environment: panel-production-backup/);
    expect(yaml).toMatch(/timeout-minutes:/);
  });

  it("pins third-party actions by commit SHA", () => {
    expect(yaml).toMatch(/actions\/checkout@[0-9a-f]{40}/);
    expect(yaml).toMatch(/actions\/setup-node@[0-9a-f]{40}/);
  });

  it("installs postgresql-client-17", () => {
    expect(yaml).toMatch(/postgresql-client-17/);
  });
});