import { afterEach, describe, expect, it, vi } from "vitest";

import { GET as getWorkshops } from "@/app/api/exports/workshops/route";
import { GET as getSummary } from "@/app/api/exports/summary/route";
import { resetExportOverlapGuardForTests } from "@/features/admin/server/admin-export-overlap-guard";

const resolveAdminExportActor = vi.fn();
const loadExportAppConfig = vi.fn();
const buildAdminWorkshopsExportStream = vi.fn();
const buildAdminSummaryExportStream = vi.fn();
const logAdminExport = vi.fn();

vi.mock("@/features/admin/server/admin-export-http", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/features/admin/server/admin-export-http")>();
  return {
    ...actual,
    resolveAdminExportActor: (...args: unknown[]) => resolveAdminExportActor(...args),
    loadExportAppConfig: (...args: unknown[]) => loadExportAppConfig(...args),
  };
});

vi.mock("@/features/admin/server/build-admin-workshops-export", () => ({
  buildAdminWorkshopsExportStream: (...args: unknown[]) => buildAdminWorkshopsExportStream(...args),
}));

vi.mock("@/features/admin/server/build-admin-summary-export", () => ({
  buildAdminSummaryExportStream: (...args: unknown[]) => buildAdminSummaryExportStream(...args),
}));

vi.mock("@/features/admin/server/admin-export-log", () => ({
  logAdminExport: (...args: unknown[]) => logAdminExport(...args),
}));

const monthUrl = (path: string) =>
  new Request(`http://localhost${path}?month=2026-06`);

describe("admin export routes (REQ-86, overlap)", () => {
  afterEach(() => {
    resetExportOverlapGuardForTests();
    vi.clearAllMocks();
  });

  it("workshops cap returns 413 empty body and logs cap_exceeded with row count", async () => {
    resolveAdminExportActor.mockResolvedValue({ ok: true, actorId: "admin-1" });
    loadExportAppConfig.mockResolvedValue({ ok: true, supabase: {} });
    buildAdminWorkshopsExportStream.mockResolvedValue({
      ok: false,
      reason: "cap_exceeded",
      rowCount: 10_001,
    });

    const response = await getWorkshops(monthUrl("/api/exports/workshops"));
    expect(response.status).toBe(413);
    expect(await response.text()).toBe("");
    expect(logAdminExport).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "admin_export_workshops",
        result: "cap_exceeded",
        rowCount: 10_001,
      }),
    );
  });

  it("workshops overlap returns 429 empty body and releases lock for a follow-up request", async () => {
    resolveAdminExportActor.mockResolvedValue({ ok: true, actorId: "admin-2" });
    loadExportAppConfig.mockResolvedValue({ ok: true, supabase: {} });

    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    buildAdminWorkshopsExportStream.mockImplementation(async () => {
      await gate;
      return { ok: false, reason: "read-error", rowCount: 0 };
    });

    const first = getWorkshops(monthUrl("/api/exports/workshops"));
    const overlapping = await getWorkshops(monthUrl("/api/exports/workshops"));

    expect(overlapping.status).toBe(429);
    expect(await overlapping.text()).toBe("");
    expect(logAdminExport).toHaveBeenCalledWith(
      expect.objectContaining({ result: "overlap", rowCount: 0 }),
    );

    release();
    const after = await first;
    expect(after.status).toBe(404);

    logAdminExport.mockClear();
    buildAdminWorkshopsExportStream.mockResolvedValue({
      ok: false,
      reason: "read-error",
      rowCount: 0,
    });
    const third = await getWorkshops(monthUrl("/api/exports/workshops"));
    expect(third.status).toBe(404);
    expect(logAdminExport).not.toHaveBeenCalledWith(
      expect.objectContaining({ result: "overlap" }),
    );
  });

  it("summary overlap returns 429 empty body", async () => {
    resolveAdminExportActor.mockResolvedValue({ ok: true, actorId: "admin-3" });
    loadExportAppConfig.mockResolvedValue({
      ok: true,
      supabase: {},
      reportingStartMonth: "2026-01-01",
      deadlineDay: 5,
    });

    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    buildAdminSummaryExportStream.mockImplementation(async () => {
      await gate;
      return { ok: false, reason: "read-error", rowCount: 0 };
    });

    const first = getSummary(monthUrl("/api/exports/summary"));
    const overlapping = await getSummary(monthUrl("/api/exports/summary"));
    expect(overlapping.status).toBe(429);
    expect(await overlapping.text()).toBe("");
    release();
    await first;
  });

  it("logs partial rowCount on builder read-error", async () => {
    resolveAdminExportActor.mockResolvedValue({ ok: true, actorId: "admin-4" });
    loadExportAppConfig.mockResolvedValue({ ok: true, supabase: {} });
    buildAdminWorkshopsExportStream.mockResolvedValue({
      ok: false,
      reason: "read-error",
      rowCount: 3,
    });

    const response = await getWorkshops(monthUrl("/api/exports/workshops"));
    expect(response.status).toBe(404);
    expect(logAdminExport).toHaveBeenCalledWith(
      expect.objectContaining({ result: "error", rowCount: 3 }),
    );
  });
});