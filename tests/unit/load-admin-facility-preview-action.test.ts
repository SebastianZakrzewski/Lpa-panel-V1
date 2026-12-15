import { describe, expect, it, vi } from "vitest";

const requireAdminFacilitiesAccess = vi.fn();
const readAdminActiveFacilityById = vi.fn();
const createServerSupabaseClient = vi.fn(async () => ({}));

vi.mock("@/features/facilities/server/require-admin-facilities-access", () => ({
  requireAdminFacilitiesAccess: (...args: unknown[]) => requireAdminFacilitiesAccess(...args),
}));

vi.mock("@/features/facilities/repositories/facilities-repository", () => ({
  readAdminActiveFacilityById: (...args: unknown[]) => readAdminActiveFacilityById(...args),
  mapFacilityRowToFormState: (row: { id: string; name: string }) => ({
    id: row.id,
    name: row.name,
    kind: "school",
    city: "",
    postalCode: "",
    street: "",
    contactPerson: "",
    phone: "",
    email: "",
    note: "",
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: () => createServerSupabaseClient(),
}));

describe("unit / load admin facility preview action (AD-38, E02-REQ-112)", () => {
  it("returns not-found for a non-UUID facility id before querying", async () => {
    requireAdminFacilitiesAccess.mockResolvedValue({
      ok: true,
      session: { userId: "admin-1", roles: ["admin"] },
    });
    const { loadAdminFacilityPreviewAction } = await import(
      "@/features/facilities/actions/load-admin-facility-preview-action"
    );
    const result = await loadAdminFacilityPreviewAction("not-a-uuid");
    expect(result).toEqual({ ok: false, reason: "not-found" });
    expect(readAdminActiveFacilityById).not.toHaveBeenCalled();
  });

  it("returns not-found when the session is not an admin before querying (E02-REQ-93)", async () => {
    requireAdminFacilitiesAccess.mockResolvedValue({ ok: false, reason: "forbidden" });
    const { loadAdminFacilityPreviewAction } = await import(
      "@/features/facilities/actions/load-admin-facility-preview-action"
    );
    const id = "f0000001-0001-4001-8001-000000000001";
    const result = await loadAdminFacilityPreviewAction(id);
    expect(result).toEqual({ ok: false, reason: "not-found" });
    expect(readAdminActiveFacilityById).not.toHaveBeenCalled();
  });

  it("returns not-found when the facility row is missing", async () => {
    requireAdminFacilitiesAccess.mockResolvedValue({
      ok: true,
      session: { userId: "admin-1", roles: ["admin"] },
    });
    readAdminActiveFacilityById.mockResolvedValue({ row: null, error: null });
    const { loadAdminFacilityPreviewAction } = await import(
      "@/features/facilities/actions/load-admin-facility-preview-action"
    );
    const id = "f0000001-0001-4001-8001-000000000001";
    const result = await loadAdminFacilityPreviewAction(id);
    expect(result).toEqual({ ok: false, reason: "not-found" });
  });

  it("returns read-failed only for query errors, not for forbidden or missing rows", async () => {
    requireAdminFacilitiesAccess.mockResolvedValue({
      ok: true,
      session: { userId: "admin-1", roles: ["admin"] },
    });
    readAdminActiveFacilityById.mockResolvedValue({ row: null, error: { message: "db" } });
    const { loadAdminFacilityPreviewAction } = await import(
      "@/features/facilities/actions/load-admin-facility-preview-action"
    );
    const id = "f0000001-0001-4001-8001-000000000001";
    const result = await loadAdminFacilityPreviewAction(id);
    expect(result).toEqual({ ok: false, reason: "read-failed" });
  });
});
