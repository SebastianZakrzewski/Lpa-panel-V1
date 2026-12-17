import { describe, expect, it, vi } from "vitest";

const listOwnActiveFacilities = vi.fn();
const readOwnFacilityById = vi.fn();

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("notFound");
  }),
  redirect: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({})),
}));

vi.mock("@/features/account/server/load-session-roles", () => ({
  requireSessionUser: vi.fn().mockResolvedValue({
    ok: true,
    session: { userId: "admin-only", roles: ["admin"] },
  }),
}));

vi.mock("@/features/facilities/repositories/facilities-repository", () => ({
  listOwnActiveFacilities: (...args: unknown[]) => listOwnActiveFacilities(...args),
  readOwnFacilityById: (...args: unknown[]) => readOwnFacilityById(...args),
  mapFacilityRowToFormState: vi.fn(),
}));

vi.mock("@/features/facilities/components/facility-list", () => ({
  FacilityList: () => null,
}));

vi.mock("@/features/facilities/components/facility-form", () => ({
  FacilityForm: () => null,
}));

vi.mock("@/features/facilities/components/facilities-read-error", () => ({
  FacilitiesReadError: () => null,
}));

describe("unit / facilities pages route guard (E02-REQ-01, E02-REQ-07)", () => {
  it("admin-only session does not read facilities on the list page", async () => {
    const FacilitiesPage = (await import("@/app/(trainer)/facilities/page")).default;
    await expect(FacilitiesPage()).rejects.toThrow("notFound");
    expect(listOwnActiveFacilities).not.toHaveBeenCalled();
  });

  it("admin-only session does not read a facility on the detail page", async () => {
    const FacilityDetailPage = (
      await import("@/app/(trainer)/facilities/[id]/page")
    ).default;
    await expect(
      FacilityDetailPage({
        params: Promise.resolve({
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        }),
        searchParams: Promise.resolve({}),
      }),
    ).rejects.toThrow("notFound");
    expect(readOwnFacilityById).not.toHaveBeenCalled();
  });

  it("admin-only session cannot open the new facility page", async () => {
    const NewFacilityPage = (await import("@/app/(trainer)/facilities/new/page")).default;
    await expect(NewFacilityPage()).rejects.toThrow("notFound");
  });
});