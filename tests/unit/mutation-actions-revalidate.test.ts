import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTrainerSurfaces = vi.fn();
const getUser = vi.fn();
const fetchUserRoles = vi.fn();

vi.mock("@/lib/cache/revalidate-trainer-surfaces", () => ({
  revalidateTrainerSurfaces: (...args: unknown[]) => revalidateTrainerSurfaces(...args),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser },
  })),
}));

vi.mock("@/features/account/repositories/user-roles-repository", () => ({
  fetchUserRoles: (...args: unknown[]) => fetchUserRoles(...args),
}));

vi.mock("@/lib/server/schedule-after-response", () => ({
  scheduleAfterResponse: vi.fn(),
}));

vi.mock("@/app/api/cron/notices/send-report-submitted-mail", () => ({
  sendReportSubmittedMail: vi.fn(async () => undefined),
}));

describe("mutation server actions revalidate trainer surfaces", () => {
  const trainerId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({ data: { user: { id: trainerId } } });
    fetchUserRoles.mockResolvedValue({
      roles: [{ role: "trainer" }],
      error: null,
    });
  });

  it("saveFacilityAction revalidates on success", async () => {
    vi.doMock("@/features/facilities/repositories/facilities-repository", () => ({
      insertFacilityForOwner: vi.fn(async () => ({
        row: { id: "fac-1" },
        error: null,
      })),
      updateOwnFacility: vi.fn(),
    }));
    const { saveFacilityAction } = await import(
      "@/features/facilities/actions/save-facility-action"
    );
    const result = await saveFacilityAction({
      name: "Placówka",
      kind: "primary_school",
      city: "Miasto",
      postalCode: "00-001",
      phone: "123",
    });
    expect(result.ok).toBe(true);
    expect(revalidateTrainerSurfaces).toHaveBeenCalledTimes(1);
  });

  it("deleteWorkshopAction revalidates on success", async () => {
    const workshopSelect = vi.fn();
    const reportSelect = vi.fn();
    const deleteWorkshopAndDocument = vi.fn(async () => ({
      data: { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" },
      error: null,
    }));
    vi.doMock("@/lib/supabase/server", () => ({
      createServerSupabaseClient: vi.fn(async () => ({
        auth: { getUser },
        from: (table: string) => {
          if (table === "workshops") {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: workshopSelect,
                }),
              }),
            };
          }
          if (table === "monthly_reports") {
            return {
              select: () => ({
                eq: () => ({
                  eq: () => ({
                    maybeSingle: reportSelect,
                  }),
                }),
              }),
            };
          }
          throw new Error(`unexpected table ${table}`);
        },
      })),
    }));
    vi.doMock("@/features/report/repositories/workshops-repository", () => ({
      deleteWorkshopAndDocument,
    }));
    workshopSelect.mockResolvedValue({
      data: {
        trainer_id: trainerId,
        state: "draft",
        report_month: "2026-01-01",
      },
    });
    reportSelect.mockResolvedValue({ data: { status: "open" } });
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({
      workshopId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    });
    expect(result.ok).toBe(true);
    expect(revalidateTrainerSurfaces).toHaveBeenCalledTimes(1);
  });

  it("chooseZeroMonthlyReportAction revalidates on success", async () => {
    const listWorkshopsForTrainerMonth = vi.fn(async () => ({ data: [], error: null }));
    const callChooseZeroMonthlyReport = vi.fn(async () => ({
      data: { id: "rep-1", version: 1, kind: "zero", status: "open" },
      error: null,
    }));
    vi.doMock("@/features/report/repositories/workshops-repository", () => ({
      listWorkshopsForTrainerMonth,
    }));
    vi.doMock("@/features/report/repositories/monthly-reports-repository", () => ({
      callChooseZeroMonthlyReport,
    }));
    const { chooseZeroMonthlyReportAction } = await import(
      "@/features/report/actions/choose-zero-monthly-report-action"
    );
    const result = await chooseZeroMonthlyReportAction({ reportMonth: "2026-01-01" });
    expect(result.ok).toBe(true);
    expect(revalidateTrainerSurfaces).toHaveBeenCalledTimes(1);
  });

  it("attachWorkshopDocumentAction revalidates on insert success", async () => {
    const workshopSelect = vi.fn();
    const reportSelect = vi.fn();
    const download = vi.fn();
    const remove = vi.fn();
    const insert = vi.fn();
    vi.doMock("@/lib/supabase/server", () => ({
      createServerSupabaseClient: vi.fn(async () => ({
        auth: { getUser },
        from: (table: string) => {
          if (table === "workshops") {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: workshopSelect,
                }),
              }),
            };
          }
          if (table === "monthly_reports") {
            return {
              select: () => ({
                eq: () => ({
                  eq: () => ({
                    maybeSingle: reportSelect,
                  }),
                }),
              }),
            };
          }
          if (table === "workshop_documents") {
            return {
              insert: () => ({
                select: () => ({
                  single: insert,
                }),
              }),
            };
          }
          throw new Error(`unexpected table ${table}`);
        },
        storage: {
          from: () => ({
            download,
            remove,
          }),
        },
      })),
    }));
    vi.doMock("@/features/report/repositories/workshops-repository", () => ({
      fetchWorkshopDocument: vi.fn(async () => ({ data: null })),
      callReplaceWorkshopDocument: vi.fn(),
    }));
    workshopSelect.mockResolvedValue({
      data: {
        trainer_id: trainerId,
        organizer: "own",
        report_month: "2026-01-01",
      },
    });
    reportSelect.mockResolvedValue({ data: { status: "open" } });
    download.mockResolvedValue({
      data: new Blob([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x25])]),
      error: null,
    });
    insert.mockResolvedValue({ data: { id: "doc-1" }, error: null });
    const { attachWorkshopDocumentAction } = await import(
      "@/features/report/actions/attach-workshop-document-action"
    );
    const result = await attachWorkshopDocumentAction({
      workshopId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      objectKey: `${trainerId}/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/obj`,
      originalName: "minimal.pdf",
      mimeType: "application/pdf",
      sizeBytes: 5,
    });
    expect(result.ok).toBe(true);
    expect(revalidateTrainerSurfaces).toHaveBeenCalledTimes(1);
  });

  it("saveWorkshopDraftAction revalidates on insert success", async () => {
    const listOpenObligationMonthIsosForTrainer = vi.fn(async () => ["2026-01-01"]);
    const fetchMonthlyReportForTrainerMonth = vi.fn(async () => ({ data: null }));
    const insertWorkshop = vi.fn(async () => ({
      data: { id: "ws-1", version: 1 },
      error: null,
    }));
    const insertOpenWorkshopsReport = vi.fn(async () => ({
      data: { id: "rep-1", version: 1 },
      error: null,
    }));
    vi.doMock("@/features/report/server/list-open-obligation-months", () => ({
      listOpenObligationMonthIsosForTrainer,
    }));
    vi.doMock("@/features/report/repositories/monthly-reports-repository", () => ({
      fetchMonthlyReportForTrainerMonth,
      insertOpenWorkshopsReport,
      callSwitchMonthlyReportToWorkshops: vi.fn(),
    }));
    vi.doMock("@/features/report/repositories/workshops-repository", () => ({
      fetchWorkshopForTrainer: vi.fn(),
      fetchWorkshopDocument: vi.fn(),
      updateWorkshopIfVersion: vi.fn(),
      insertWorkshop,
      deleteWorkshopAndDocument: vi.fn(),
    }));
    const { saveWorkshopDraftAction } = await import(
      "@/features/report/actions/save-workshop-draft-action"
    );
    const result = await saveWorkshopDraftAction({
      reportMonth: "2026-01-01",
      facilityId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      model: "own_unpaid",
      deliveryDate: "2026-01-10",
      deliveryEndDate: "2026-01-10",
      fundingSourceCode: "school",
      fundingDescription: "",
      foundationOrderNumber: "",
      groupCount: 1,
      teachingPeriods: 2,
      classes: "3a",
      ageFrom: 8,
      ageTo: 10,
      children: 12,
      coTrainerText: "",
      courseText: "Opis",
    });
    expect(result.ok).toBe(true);
    expect(revalidateTrainerSurfaces).toHaveBeenCalledTimes(1);
  });

  it("submitMonthlyReportAction revalidates on success", async () => {
    const callSubmitMonthlyReport = vi.fn(async () => ({
      data: { status: "submitted" },
      error: null,
    }));
    vi.doMock("@/features/report/repositories/workshops-repository", () => ({
      callSubmitMonthlyReport,
    }));
    const { submitMonthlyReportAction } = await import(
      "@/features/report/actions/submit-monthly-report-action"
    );
    const result = await submitMonthlyReportAction({
      reportId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      version: 1,
      declared: true,
    });
    expect(result.ok).toBe(true);
    expect(revalidateTrainerSurfaces).toHaveBeenCalledTimes(1);
  });
});