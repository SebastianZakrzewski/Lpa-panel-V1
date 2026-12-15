import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("dump-lpa-schema.sh (E05-REQ-58)", () => {
  it("limits pg_dump to schema lpa", () => {
    const script = readFileSync(
      path.resolve(import.meta.dirname, "../../scripts/nightly-backup/dump-lpa-schema.sh"),
      "utf8",
    );
    expect(script).toMatch(/--schema="\$NIGHTLY_BACKUP_SCHEMA"/);
    const common = readFileSync(
      path.resolve(import.meta.dirname, "../../scripts/nightly-backup/common.sh"),
      "utf8",
    );
    expect(common).toMatch(/NIGHTLY_BACKUP_SCHEMA="lpa"/);
  });
});