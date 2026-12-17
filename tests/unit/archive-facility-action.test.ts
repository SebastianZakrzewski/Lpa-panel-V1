import { beforeEach, describe, expect, it, vi } from "vitest";

import { NOT_FOUND_MESSAGE } from "@/features/facilities/domain/facility-messages";

const getUser = vi.fn();
const fetchUserRoles = vi.fn();
const archiveOwnFacility = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser },
  })),
}));

vi.mock("@/features/account/repositories/user-roles-repository", () => ({
  fetchUserRoles: (...args: unknown[]) => fetchUserRoles(...args),
}));

vi.mock("@/features/facilities/repositories/facilities-repository", () => ({
  archiveOwnFacility: (...args: unknown[]) => archiveOwnFacility(...args),
}));

describe("archiveFacilityAction", () => {
  const facilityId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({ data: { user: { id: "trainer-session" } } });
    fetchUserRoles.mockResolvedValue({
      roles: [{ role: "trainer" }],
      error: null,
    });
    archiveOwnFacility.mockResolvedValue({ updated: true, error: null });
  });

  it("returns not-found when zero rows were updated (REQ-20-03, AD-109)", async () => {
    archiveOwnFacility.mockResolvedValue({ updated: false, error: null });
    const { archiveFacilityAction } = await import(
      "@/features/facilities/actions/archive-facility-action"
    );
    const result = await archiveFacilityAction({ facilityId });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe(NOT_FOUND_MESSAGE);
    }
  });

  it("archives when the repository reports an update (positive control)", async () => {
    const { archiveFacilityAction } = await import(
      "@/features/facilities/actions/archive-facility-action"
    );
    const result = await archiveFacilityAction({ facilityId });
    expect(result.ok).toBe(true);
    expect(archiveOwnFacility).toHaveBeenCalledWith(
      expect.anything(),
      "trainer-session",
      facilityId,
    );
  });
});