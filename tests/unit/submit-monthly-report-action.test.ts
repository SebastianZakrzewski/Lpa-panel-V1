import { beforeEach, describe, expect, it, vi } from "vitest";

import { mapSubmitMonthlyReportRpcError } from "@/features/report/domain/submit-monthly-report-errors";
import {
  INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE,
  NOT_FOUND_MESSAGE,
  STALE_VERSION_MESSAGE,
  SUBMIT_DECLARATION_REQUIRED_MESSAGE,
  SUBMIT_UNEXPECTED_ERROR_MESSAGE,
} from "@/features/report/domain/report-messages";

const getUser = vi.fn();
const fetchUserRoles = vi.fn();
const callSubmitMonthlyReport = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser },
  })),
}));

vi.mock("@/features/account/repositories/user-roles-repository", () => ({
  fetchUserRoles: (...args: unknown[]) => fetchUserRoles(...args),
}));

vi.mock("@/features/report/repositories/workshops-repository", () => ({
  callSubmitMonthlyReport: (...args: unknown[]) => callSubmitMonthlyReport(...args),
}));

describe("submit monthly report action / RPC errors", () => {
  it("maps declaration_required to Polish declaration message (PR #51 review)", () => {
    const mapped = mapSubmitMonthlyReportRpcError("declaration_required");
    expect(mapped.formError).toBe(SUBMIT_DECLARATION_REQUIRED_MESSAGE);
    expect(mapped.isUnexpected).toBe(false);
  });

  it("maps incomplete_workshop to dedicated message instead of generic not found", () => {
    const mapped = mapSubmitMonthlyReportRpcError("incomplete_workshop");
    expect(mapped.formError).toBe(INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE);
    expect(mapSubmitMonthlyReportRpcError("incomplete_workshop:classes").formError).not.toBe(
      NOT_FOUND_MESSAGE,
    );
  });

  it("maps stale_version, not_found, and rejects unknown as unexpected", () => {
    expect(mapSubmitMonthlyReportRpcError("stale_version").formError).toBe(STALE_VERSION_MESSAGE);
    expect(mapSubmitMonthlyReportRpcError("not_found").formError).toBe(NOT_FOUND_MESSAGE);
    const unknown = mapSubmitMonthlyReportRpcError("unknown");
    expect(unknown.formError).toBe(SUBMIT_UNEXPECTED_ERROR_MESSAGE);
    expect(unknown.isUnexpected).toBe(true);
  });

  it("maps ambiguous SQL failure to generic submit error, not not found", () => {
    const mapped = mapSubmitMonthlyReportRpcError({
      code: "42702",
      message: 'column reference "ar.agreement_id" is ambiguous',
    });
    expect(mapped.formError).toBe(SUBMIT_UNEXPECTED_ERROR_MESSAGE);
    expect(mapped.formError).not.toBe(NOT_FOUND_MESSAGE);
    expect(mapped.isUnexpected).toBe(true);
  });
});

describe("submitMonthlyReportAction", () => {
  const trainerId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const reportId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({ data: { user: { id: trainerId } } });
    fetchUserRoles.mockResolvedValue({
      roles: [{ role: "trainer" }],
      error: null,
    });
  });

  it("logs structured metadata for unexpected RPC errors without PII", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    callSubmitMonthlyReport.mockResolvedValue({
      data: null,
      error: {
        code: "42702",
        message: 'column reference "ar.agreement_id" is ambiguous',
        details: null,
        hint: null,
      },
    });

    const { submitMonthlyReportAction } = await import(
      "@/features/report/actions/submit-monthly-report-action"
    );
    const result = await submitMonthlyReportAction({
      reportId,
      version: 1,
      declared: true,
    });

    expect(result).toEqual({
      ok: false,
      formError: SUBMIT_UNEXPECTED_ERROR_MESSAGE,
    });
    expect(errorSpy).toHaveBeenCalledWith({
      action: "submitMonthlyReportAction",
      reportId,
      code: "42702",
      message: 'column reference "ar.agreement_id" is ambiguous',
      details: null,
      hint: null,
    });
    errorSpy.mockRestore();
  });

  it("maps stale_version, declaration_required, incomplete_workshop, and not_found from the action", async () => {
    const cases: Array<{ code: string; message: string; expected: string }> = [
      { code: "P0001", message: "stale_version", expected: STALE_VERSION_MESSAGE },
      {
        code: "P0001",
        message: "declaration_required",
        expected: SUBMIT_DECLARATION_REQUIRED_MESSAGE,
      },
      {
        code: "P0001",
        message: "incomplete_workshop",
        expected: INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE,
      },
      { code: "P0001", message: "not_found", expected: NOT_FOUND_MESSAGE },
    ];

    const { submitMonthlyReportAction } = await import(
      "@/features/report/actions/submit-monthly-report-action"
    );

    for (const item of cases) {
      callSubmitMonthlyReport.mockResolvedValueOnce({
        data: null,
        error: { code: item.code, message: item.message, details: null, hint: null },
      });
      const result = await submitMonthlyReportAction({
        reportId,
        version: 1,
        declared: true,
      });
      expect(result).toEqual({ ok: false, formError: item.expected });
    }
  });
});