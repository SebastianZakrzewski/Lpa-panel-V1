import { parseExportMonthSearchParam } from "@/features/admin/domain/admin-export-schema";
import { logAdminExport } from "@/features/admin/server/admin-export-log";
import {
  emptyExportResponse,
  loadExportAppConfig,
  resolveAdminExportActor,
  streamExportResponse,
} from "@/features/admin/server/admin-export-http";
import {
  exportOverlapKey,
  withExportOverlapGuard,
} from "@/features/admin/server/admin-export-overlap-guard";
import { buildAdminWorkshopsExportStream } from "@/features/admin/server/build-admin-workshops-export";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await resolveAdminExportActor();
  if (!auth.ok) {
    logAdminExport({
      event: "admin_export_workshops",
      actor: null,
      month: null,
      result: "forbidden",
      rowCount: 0,
    });
    return emptyExportResponse(404);
  }

  const url = new URL(request.url);
  const monthParam = parseExportMonthSearchParam(url.searchParams.get("month"));
  if (!monthParam) {
    logAdminExport({
      event: "admin_export_workshops",
      actor: auth.actorId,
      month: url.searchParams.get("month"),
      result: "invalid_month",
      rowCount: 0,
    });
    return emptyExportResponse(404);
  }

  const month = monthParam.month;
  const overlapKey = exportOverlapKey(auth.actorId, "workshops");
  const guarded = await withExportOverlapGuard(overlapKey, async () => {
    const config = await loadExportAppConfig();
    if (!config.ok) {
      return { kind: "error" as const, rowCount: 0 };
    }

    const built = await buildAdminWorkshopsExportStream(config.supabase, month);
    if (!built.ok) {
      if (built.reason === "cap_exceeded") {
        return { kind: "cap" as const, rowCount: built.rowCount };
      }
      if (built.reason === "page_mismatch") {
        return { kind: "page_mismatch" as const, rowCount: built.rowCount };
      }
      return { kind: "error" as const, rowCount: built.rowCount };
    }
    return { kind: "stream" as const, built };
  });

  if (!guarded.ok) {
    logAdminExport({
      event: "admin_export_workshops",
      actor: auth.actorId,
      month,
      result: "overlap",
      rowCount: 0,
    });
    return emptyExportResponse(429);
  }

  const result = guarded.value;
  if (result.kind === "cap") {
    logAdminExport({
      event: "admin_export_workshops",
      actor: auth.actorId,
      month,
      result: "cap_exceeded",
      rowCount: result.rowCount,
    });
    return emptyExportResponse(413);
  }
  if (result.kind === "page_mismatch") {
    logAdminExport({
      event: "admin_export_workshops",
      actor: auth.actorId,
      month,
      result: "error",
      rowCount: result.rowCount,
    });
    return emptyExportResponse(404);
  }
  if (result.kind === "error") {
    logAdminExport({
      event: "admin_export_workshops",
      actor: auth.actorId,
      month,
      result: "error",
      rowCount: result.rowCount,
    });
    return emptyExportResponse(404);
  }

  logAdminExport({
    event: "admin_export_workshops",
    actor: auth.actorId,
    month,
    result: "success",
    rowCount: result.built.rowCount,
  });
  return streamExportResponse(
    result.built.stream,
    `warsztaty-${month.slice(0, 7)}.xlsx`,
  );
}