import { describe, expect, it, vi } from "vitest";

const countActiveFacilities = vi.fn();
const listAdminActiveFacilitiesPage = vi.fn();

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`redirect:${url}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("notFound");
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({})),
}));

vi.mock("@/features/facilities/server/require-admin-facilities-access", () => ({
  guardAdminFacilitiesPage: vi.fn(async () => ({ userId: "admin-1", roles: ["admin"] })),
}));

vi.mock("@/features/facilities/repositories/facilities-repository", () => ({
  countActiveFacilities: (...args: unknown[]) => countActiveFacilities(...args),
  listAdminActiveFacilitiesPage: (...args: unknown[]) =>
    listAdminActiveFacilitiesPage(...args),
}));

vi.mock("@/features/facilities/components/admin-facility-list", () => ({
  AdminFacilityList: () => null,
}));

vi.mock("@/features/facilities/components/facilities-read-error", () => ({
  FacilitiesReadError: () => null,
}));

describe("unit / admin facilities page redirects (E02-REQ-95, 101)", () => {
  it("redirects anonymous-bound bad page requests to the last page after count", async () => {
    countActiveFacilities.mockResolvedValue({ count: 26, error: null });
    listAdminActiveFacilitiesPage.mockResolvedValue({ rows: [], error: null });

    const AdminFacilitiesPage = (await import("@/app/(admin)/facilities/page")).default;
    await expect(
      AdminFacilitiesPage({
        searchParams: Promise.resolve({ page: "99" }),
      }),
    ).rejects.toThrow("redirect:/admin/facilities?page=2");
    expect(listAdminActiveFacilitiesPage).not.toHaveBeenCalled();
  });
});