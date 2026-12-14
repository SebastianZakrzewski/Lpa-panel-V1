import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const readOwnTrainerCompany = vi.fn();
const writeOwnTrainerCompany = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser },
    from: vi.fn(),
  })),
}));

vi.mock("@/features/account/repositories/trainer-profile-repository", () => ({
  readOwnTrainerCompany: (...args: unknown[]) => readOwnTrainerCompany(...args),
  writeOwnTrainerCompany: (...args: unknown[]) => writeOwnTrainerCompany(...args),
}));

describe("saveCompanyProfileAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({ data: { user: { id: "trainer-1" } } });
    readOwnTrainerCompany.mockResolvedValue({
      companyName: null,
      companyTaxId: null,
      companyAddress: null,
    });
    writeOwnTrainerCompany.mockResolvedValue(undefined);
  });

  it("persists all three company fields through the action path", async () => {
    const { saveCompanyProfileAction } = await import(
      "@/features/account/actions/save-company-profile-action"
    );
    const result = await saveCompanyProfileAction({
      companyName: "Example sp. z o.o.",
      companyTaxId: "1234567890",
      companyAddress: "ul. Testowa 1",
    });

    expect(result.ok).toBe(true);
    expect(writeOwnTrainerCompany).toHaveBeenCalledWith(
      expect.anything(),
      "trainer-1",
      expect.objectContaining({
        companyName: "Example sp. z o.o.",
        companyTaxId: "1234567890",
        companyAddress: "ul. Testowa 1",
      }),
    );
  });
});