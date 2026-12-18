import { beforeEach, describe, expect, it, vi } from "vitest";

import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";

const getUser = vi.fn();
const fetchUserRoles = vi.fn();
const deleteWorkshopAndDocument = vi.fn();

const workshopSelect = vi.fn();
const reportSelect = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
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

vi.mock("@/features/account/repositories/user-roles-repository", () => ({
  fetchUserRoles: (...args: unknown[]) => fetchUserRoles(...args),
}));

vi.mock("@/features/report/repositories/workshops-repository", () => ({
  deleteWorkshopAndDocument: (...args: unknown[]) => deleteWorkshopAndDocument(...args),
}));

vi.mock("@/lib/cache/revalidate-trainer-surfaces", () => ({
  revalidateTrainerSurfaces: vi.fn(),
}));

describe("deleteWorkshopAction", () => {
  const workshopId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const trainerId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({ data: { user: { id: trainerId } } });
    fetchUserRoles.mockResolvedValue({
      roles: [{ role: "trainer" }],
      error: null,
    });
    workshopSelect.mockResolvedValue({
      data: {
        trainer_id: trainerId,
        state: "draft",
        report_month: "2026-01-01",
      },
    });
    reportSelect.mockResolvedValue({ data: { status: "open" } });
    deleteWorkshopAndDocument.mockResolvedValue({
      data: { id: workshopId },
      error: null,
    });
  });

  it("refuses when workshop belongs to another trainer (REQ-21-06)", async () => {
    workshopSelect.mockResolvedValue({
      data: {
        trainer_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        state: "draft",
        report_month: "2026-01-01",
      },
    });
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({ workshopId });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe(NOT_FOUND_MESSAGE);
    }
    expect(deleteWorkshopAndDocument).not.toHaveBeenCalled();
  });

  it("refuses when report month is submitted", async () => {
    reportSelect.mockResolvedValue({ data: { status: "submitted" } });
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({ workshopId });
    expect(result.ok).toBe(false);
    expect(deleteWorkshopAndDocument).not.toHaveBeenCalled();
  });

  it("refuses non-draft workshops", async () => {
    workshopSelect.mockResolvedValue({
      data: {
        trainer_id: trainerId,
        state: "submitted",
        report_month: "2026-01-01",
      },
    });
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({ workshopId });
    expect(result.ok).toBe(false);
    expect(deleteWorkshopAndDocument).not.toHaveBeenCalled();
  });

  it("reports failure when workshop delete fails after document delete (REQ-21-05)", async () => {
    deleteWorkshopAndDocument.mockResolvedValue({
      error: { message: "workshop delete failed" },
    });
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({ workshopId });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe(NOT_FOUND_MESSAGE);
    }
  });

  it("refuses when delete returns no workshop row", async () => {
    deleteWorkshopAndDocument.mockResolvedValue({ data: null, error: null });
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({ workshopId });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe(NOT_FOUND_MESSAGE);
    }
  });

  it("deletes own draft when guards pass (positive control)", async () => {
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({ workshopId });
    expect(result.ok).toBe(true);
    expect(deleteWorkshopAndDocument).toHaveBeenCalledWith(expect.anything(), workshopId);
  });
});