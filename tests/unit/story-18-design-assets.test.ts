import { describe, expect, it } from "vitest";

import {
  checkCommittedPublicRasters,
  checkReferencedRasters,
} from "../../scripts/check-referenced-rasters.mjs";

describe("story 18 design application and assets", () => {
  it("REQ-18-01..04: referenced hub, hero, and login rasters are WebP, exist, under 400 KB, no spaces", () => {
    const { referenced, errors } = checkReferencedRasters();
    expect(errors, errors.join("\n")).toEqual([]);
    expect(referenced.length).toBeGreaterThan(0);
    for (const path of referenced) {
      expect(path.endsWith(".webp")).toBe(true);
      expect(path.includes(" ")).toBe(false);
    }
  });

  it("REQ-18-01..04: committed public/images rasters are WebP (except allow-listed brand mark), under 400 KB, no spaces", () => {
    const { errors } = checkCommittedPublicRasters();
    expect(errors, errors.join("\n")).toEqual([]);
  });
});