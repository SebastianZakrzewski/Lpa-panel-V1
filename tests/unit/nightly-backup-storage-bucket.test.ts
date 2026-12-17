import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("fetch-workshop-files.mjs (E05-REQ-59)", () => {
  it("targets lpa-workshop-files only", () => {
    const script = readFileSync(
      path.resolve(import.meta.dirname, "../../scripts/nightly-backup/fetch-workshop-files.mjs"),
      "utf8",
    );
    expect(script).toMatch(/const BUCKET = "lpa-workshop-files"/);
  });
});