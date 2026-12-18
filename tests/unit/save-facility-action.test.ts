import { beforeEach, describe, expect, it, vi } from "vitest";

import { KIND_REQUIRED_MESSAGE } from "@/features/facilities/domain/facility-kind";
import {
  CONTACT_POSITION_MAX_LENGTH_MESSAGE,
  RSPO_MAX_LENGTH_MESSAGE,
} from "@/features/facilities/domain/facility-messages";

const getUser = vi.fn();
const fetchUserRoles = vi.fn();
const insertFacilityForOwner = vi.fn();
const updateOwnFacility = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser },
  })),
}));

vi.mock("@/features/account/repositories/user-roles-repository", () => ({
  fetchUserRoles: (...args: unknown[]) => fetchUserRoles(...args),
}));

vi.mock("@/features/facilities/repositories/facilities-repository", () => ({
  insertFacilityForOwner: (...args: unknown[]) => insertFacilityForOwner(...args),
  updateOwnFacility: (...args: unknown[]) => updateOwnFacility(...args),
}));

vi.mock("@/lib/cache/revalidate-trainer-surfaces", () => ({
  revalidateTrainerSurfaces: vi.fn(),
}));

describe("saveFacilityAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({ data: { user: { id: "trainer-session" } } });
    fetchUserRoles.mockResolvedValue({
      roles: [{ role: "trainer" }],
      error: null,
    });
    insertFacilityForOwner.mockResolvedValue({
      row: { id: "fac-1" },
      error: null,
    });
    updateOwnFacility.mockResolvedValue({ row: null, error: null });
  });

  it("persists owner as session user, not a forged client field (E02-REQ-43)", async () => {
    const { saveFacilityAction } = await import(
      "@/features/facilities/actions/save-facility-action"
    );
    const result = await saveFacilityAction({
      name: "Placówka",
      kind: "primary_school",
      city: "Miasto",
      postalCode: "00-001",
      phone: "123",
    });

    expect(result.ok).toBe(true);
    expect(insertFacilityForOwner).toHaveBeenCalledWith(
      expect.anything(),
      "trainer-session",
      expect.objectContaining({
        city: "Miasto",
      }),
    );
  });

  it("strips forged owner_trainer_id and inserts with session user (E02-REQ-44)", async () => {
    const { saveFacilityAction } = await import(
      "@/features/facilities/actions/save-facility-action"
    );
    const result = await saveFacilityAction({
      name: "Placówka",
      kind: "primary_school",
      city: "Miasto",
      postalCode: "00-001",
      phone: "123",
      owner_trainer_id: "00000000-0000-4000-8000-000000000099",
      archived_at: "2026-01-01T00:00:00.000Z",
      created_at: "2026-01-01T00:00:00.000Z",
    });

    expect(result.ok).toBe(true);
    expect(insertFacilityForOwner).toHaveBeenCalledWith(
      expect.anything(),
      "trainer-session",
      expect.anything(),
    );
  });

  it("saves incomplete facility with ok, isComplete false and gap labels (AD-95)", async () => {
    const { saveFacilityAction } = await import(
      "@/features/facilities/actions/save-facility-action"
    );
    const result = await saveFacilityAction({
      name: "Placówka robocza",
      kind: "primary_school",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.isComplete).toBe(false);
      expect(result.missingRequired).toEqual(
        expect.arrayContaining(["miejscowości", "kodu pocztowego", "województwa"]),
      );
    }
    expect(insertFacilityForOwner).toHaveBeenCalled();
  });

  it("returns fieldErrors.kind when update clears kind (NOT NULL column)", async () => {
    const { saveFacilityAction } = await import(
      "@/features/facilities/actions/save-facility-action"
    );
    const result = await saveFacilityAction({
      id: "00000000-0000-4000-8000-000000000099",
      name: "Placówka",
      kind: "",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.kind).toBe(KIND_REQUIRED_MESSAGE);
    }
    expect(updateOwnFacility).not.toHaveBeenCalled();
  });

  it("returns rspo field error instead of FACILITY_SAVE_FAILED for overlong RSPO", async () => {
    const { saveFacilityAction } = await import(
      "@/features/facilities/actions/save-facility-action"
    );
    const result = await saveFacilityAction({
      name: "Placówka",
      kind: "primary_school",
      rspo: "r".repeat(33),
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.rspo).toBe(RSPO_MAX_LENGTH_MESSAGE);
      expect(result.formError).toBeUndefined();
    }
    expect(insertFacilityForOwner).not.toHaveBeenCalled();
  });

  it("returns contactPosition field error for overlong stanowisko", async () => {
    const { saveFacilityAction } = await import(
      "@/features/facilities/actions/save-facility-action"
    );
    const result = await saveFacilityAction({
      name: "Placówka",
      kind: "primary_school",
      contactPosition: "s".repeat(201),
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.contactPosition).toBe(CONTACT_POSITION_MAX_LENGTH_MESSAGE);
    }
  });
});