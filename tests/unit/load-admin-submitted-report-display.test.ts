import { describe, expect, it, vi, beforeEach } from "vitest";

import {
  ADMIN_BLANK_COMPANY,
  ADMIN_BLANK_CONTRACT_SETTLEMENT,
} from "@/features/admin/domain/admin-messages";

const fetchSubmittedMonthlyReportById = vi.fn();
const listSubmittedWorkshopsForReportMonth = vi.fn();
const fetchTrainerCompanyName = vi.fn();

vi.mock("@/features/admin/repositories/admin-report-read-repository", () => ({
  fetchSubmittedMonthlyReportById: (...args: unknown[]) =>
    fetchSubmittedMonthlyReportById(...args),
  fetchWorkshopDocumentMeta: vi.fn(),
  listSubmittedWorkshopsForReportMonth: (...args: unknown[]) =>
    listSubmittedWorkshopsForReportMonth(...args),
}));

vi.mock("@/features/report/repositories/monthly-reports-repository", () => ({
  fetchTrainerCompanyName: (...args: unknown[]) => fetchTrainerCompanyName(...args),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({})),
}));

describe("loadAdminSubmittedReport trainer display (AD-108)", () => {
  const reportId = "11111111-1111-4111-8111-111111111111";
  const trainerId = "22222222-2222-4222-8222-222222222222";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    fetchSubmittedMonthlyReportById.mockResolvedValue({
      data: {
        id: reportId,
        trainer_id: trainerId,
        month: "2026-01-01",
        kind: "zero",
        status: "submitted",
      },
      error: null,
    });
    listSubmittedWorkshopsForReportMonth.mockResolvedValue({ data: [], error: null });
  });

  it("uses personal names for contract settlement", async () => {
    fetchTrainerCompanyName.mockResolvedValue({
      data: {
        company_name: null,
        settlement_kind: "contract",
        first_name: "Imie",
        last_name: "Nazwisko",
      },
      error: null,
    });
    const { loadAdminSubmittedReport } = await import(
      "@/features/admin/server/load-admin-submitted-report"
    );
    const view = await loadAdminSubmittedReport(reportId);
    expect(view.ok).toBe(true);
    if (view.ok) {
      expect(view.trainerDisplayName).toBe("Imie Nazwisko");
    }
  });

  it("uses company fallback for invoice settlement without company name", async () => {
    fetchTrainerCompanyName.mockResolvedValue({
      data: {
        company_name: null,
        settlement_kind: "invoice",
        first_name: "Imie",
        last_name: "Nazwisko",
      },
      error: null,
    });
    const { loadAdminSubmittedReport } = await import(
      "@/features/admin/server/load-admin-submitted-report"
    );
    const view = await loadAdminSubmittedReport(reportId);
    expect(view.ok).toBe(true);
    if (view.ok) {
      expect(view.trainerDisplayName).toBe(ADMIN_BLANK_COMPANY);
      expect(view.trainerDisplayName).not.toBe(ADMIN_BLANK_CONTRACT_SETTLEMENT);
    }
  });
});