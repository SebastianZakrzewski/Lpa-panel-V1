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

vi.mock("@/features/facilities/server/load-facility-dictionaries", () => ({
  loadFacilityDictionaries: vi.fn(async () => ({
    dictionaries: {
      kinds: [],
      voivodeships: [{ code: "mazowieckie", label: "mazowieckie", sortOrder: 1 }],
      counties: [],
    },
    error: null,
  })),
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
    voivodeshipCode: null,
    created_at: new Date().toISOString(),
    companyName: null,
    isIncomplete: false,
  },
};

const emptyFilters = { search: "", voivodeshipCode: "" };

describe("unit / admin facilities page redirects (E02-REQ-95, AD-101)", () => {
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
    expect(countActiveFacilities).toHaveBeenCalledWith({}, emptyFilters);
  });

  it("passes q and voivodeship filters to list and count (E08-05-REQ-06/07)", async () => {
    countActiveFacilities.mockResolvedValue({ count: 1, error: null });
    listAdminActiveFacilitiesPage.mockResolvedValue({ rows: [sampleRow], error: null });

    const AdminFacilitiesPage = (await import("@/app/(admin)/admin/facilities/page")).default;
    await AdminFacilitiesPage({
      searchParams: Promise.resolve({
        page: "1",
        q: "alfa",
        voivodeship: "mazowieckie",
        sort: "name",
        filter: "x",
      }),
    });
    const filters = { search: "alfa", voivodeshipCode: "mazowieckie" };
    expect(countActiveFacilities).toHaveBeenCalledWith({}, filters);
    expect(listAdminActiveFacilitiesPage).toHaveBeenCalledWith({}, 0, 25, filters);
  });
});