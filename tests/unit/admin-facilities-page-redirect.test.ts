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

const sampleRow = {
  facility: {
    id: "f0000001-0001-4001-8001-000000000001",
    name: "Placówka",
    city: "Miasto",
    address: null,
    created_at: new Date().toISOString(),
    companyName: null,
    isIncomplete: false,
  },
};

describe("unit / admin facilities page redirects (E02-REQ-95, 101)", () => {
  it("redirects anonymous-bound bad page requests to the last page after count", async () => {
    countActiveFacilities.mockResolvedValue({ count: 26, error: null });
    listAdminActiveFacilitiesPage.mockResolvedValue({ rows: [], error: null });

    const AdminFacilitiesPage = (await import("@/app/(admin)/admin/facilities/page")).default;
    await expect(
      AdminFacilitiesPage({
        searchParams: Promise.resolve({ page: "99" }),
      }),
    ).rejects.toThrow("redirect:/admin/facilities?page=2");
    expect(listAdminActiveFacilitiesPage).not.toHaveBeenCalled();
  });

  it("loads the list when sort and filter params are present but ignores them (E02-REQ-98, 99, 100)", async () => {
    countActiveFacilities.mockResolvedValue({ count: 1, error: null });
    listAdminActiveFacilitiesPage.mockResolvedValue({ rows: [sampleRow], error: null });

    const AdminFacilitiesPage = (await import("@/app/(admin)/admin/facilities/page")).default;
    await AdminFacilitiesPage({
      searchParams: Promise.resolve({ page: "1", sort: "name", filter: "x" }),
    });
    expect(listAdminActiveFacilitiesPage).toHaveBeenCalledWith({}, 0, 25);
  });
});
