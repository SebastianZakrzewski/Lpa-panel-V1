import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("unit / facilities route guards (AD-38)", () => {
  it("checks trainer role before facility queries in route modules", () => {
    const listPage = readFileSync("app/(trainer)/facilities/page.tsx", "utf8");
    const detailPage = readFileSync(
      "app/(trainer)/facilities/[id]/page.tsx",
      "utf8",
    );
    expect(listPage).toMatch(
      /guardTrainerFacilitiesPage[\s\S]*listOwnActiveFacilities/,
    );
    expect(detailPage).toMatch(
      /guardTrainerFacilitiesPage[\s\S]*readOwnFacilityById/,
    );
  });
});