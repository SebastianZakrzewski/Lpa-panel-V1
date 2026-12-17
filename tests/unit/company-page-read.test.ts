import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("notFound");
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: "trainer-1" } } }),
    },
  })),
}));

vi.mock("@/features/account/repositories/trainer-profile-repository", () => ({
  readOwnTrainerCompany: vi.fn().mockRejectedValue(new Error("db read failed")),
}));

vi.mock("@/features/account/components/company-profile-form", () => ({
  CompanyProfileForm: () => null,
}));

describe("CompanyPage read errors", () => {
  it("renders a form error instead of throwing when the profile read fails", async () => {
    const CompanyPage = (await import("@/app/(trainer)/company/page")).default;
    const element = await CompanyPage();
    const serialized = JSON.stringify(element);
    expect(serialized).toContain("Nie udało się zapisać.");
    expect(serialized).not.toContain("notFound");
  });
});