import { describe, expect, it } from "vitest";

import { saveFacilitySchema } from "@/features/facilities/actions/facility-schema";

describe("unit / saveFacilitySchema", () => {
  it("rejects extra client owner and audit fields (E02-REQ-45)", () => {
    const withOwner = saveFacilitySchema.safeParse({
      name: "Placówka",
      kind: "school",
      owner_trainer_id: "00000000-0000-4000-8000-000000000099",
    });
    expect(withOwner.success).toBe(false);

    const withAudit = saveFacilitySchema.safeParse({
      name: "Placówka",
      kind: "school",
      archived_at: "2020-01-01T00:00:00.000Z",
      created_at: "2020-01-01T00:00:00.000Z",
    });
    expect(withAudit.success).toBe(false);
  });

  it("accepts allowed facility form fields", () => {
    const parsed = saveFacilitySchema.safeParse({
      name: "Placówka",
      kind: "school",
      postalCode: "00-000",
    });
    expect(parsed.success).toBe(true);
  });
});