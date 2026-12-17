import { describe, expect, it, vi } from "vitest";

const countActiveFacilities = vi.fn();
const listAdminActiveFacilitiesPage = vi.fn();

const redirect = vi.fn((url: string) => {
  throw new Error(`redirect:${url}`);
});
const notFound = vi.fn(() => {
  throw new Error("notFound");
});

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirect(url),
  notFound: () => notFound(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({})),
}));

vi.mock("@/features/facilities/server/require-admin-facilities-access", () => ({
  guardAdminFacilitiesPage: vi.fn(async () => {
    throw new Error("notFound");
  }),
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

describe("unit / admin facilities page route guard (E02-REQ-124)", () => {
  it("trainer-only session does not run the admin list query", async () => {
    const { guardAdminFacilitiesPage } = await import(
      "@/features/facilities/server/require-admin-facilities-access"
    );
    vi.mocked(guardAdminFacilitiesPage).mockRejectedValue(new Error("notFound"));

    const AdminFacilitiesPage = (await import("@/app/(admin)/admin/facilities/page")).default;
    await expect(
      AdminFacilitiesPage({ searchParams: Promise.resolve({}) }),
    ).rejects.toThrow("notFound");

    expect(countActiveFacilities).not.toHaveBeenCalled();
    expect(listAdminActiveFacilitiesPage).not.toHaveBeenCalled();
  });
});