"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import {
  mapModelToOrganizer,
  normalizeOneDayDates,
  validateWorkshopFields,
} from "@/features/report/domain/workshop-report";
import {
  KF_FILE_REMOVED_MESSAGE,
  NOT_FOUND_MESSAGE,
  REPORT_SAVE_FAILED,
  STALE_VERSION_MESSAGE,
} from "@/features/report/domain/report-messages";
import {
  callSwitchMonthlyReportToWorkshops,
  fetchMonthlyReportForTrainerMonth,
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import {
  deleteWorkshopDocument,
  fetchWorkshopDocument,
  deleteWorkshopAndDocument,
  insertWorkshop,
  updateWorkshopIfVersion,
} from "@/features/report/repositories/workshops-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { saveWorkshopSchema } from "./workshop-schema";

export type SaveWorkshopSuccess = {
  reportId: string;
  reportVersion: number;
  workshopId: string;
  workshopVersion: number;
  kfFileRemovedMessage?: string;
};

export async function saveWorkshopDraftAction(
  raw: unknown,
): Promise<ActionResult<SaveWorkshopSuccess>> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { roles: roleRows, error: rolesError } = await fetchUserRoles(supabase, user.id);
  if (rolesError || !hasTrainerAccess(new Set(roleRows.map((row) => row.role)))) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const parsed = saveWorkshopSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, formError: REPORT_SAVE_FAILED };
  }

  const input = parsed.data;
  const validation = validateWorkshopFields({
    model: input.model,
    children: input.children,
    teachingPeriods: input.teachingPeriods,
    deliveryDate: input.deliveryDate,
    deliveryEndDate: input.deliveryEndDate,
    reportMonth: input.reportMonth,
  });
  if (!validation.ok) {
    return { ok: false, fieldErrors: validation.fieldErrors };
  }

  const { organizer, ownPricing } = mapModelToOrganizer(input.model);
  const dates = normalizeOneDayDates(input.deliveryDate);

  const { data: monthReport } = await fetchMonthlyReportForTrainerMonth(
    supabase,
    user.id,
    input.reportMonth,
  );

  if (monthReport?.status === "submitted") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  if (input.reportId && monthReport && monthReport.id !== input.reportId) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  let reportId = input.reportId ?? monthReport?.id;
  let reportVersion = monthReport?.version ?? input.reportVersion;

  if (monthReport?.kind === "zero" && monthReport.status === "open") {
    const { data: reopened, error: reopenError } = await callSwitchMonthlyReportToWorkshops(
      supabase,
      monthReport.id,
    );
    if (reopenError || !reopened) {
      return { ok: false, formError: REPORT_SAVE_FAILED };
    }
    const row = Array.isArray(reopened) ? reopened[0] : reopened;
    if (!row || row.kind !== "workshops") {
      return { ok: false, formError: REPORT_SAVE_FAILED };
    }
    reportId = row.id;
    reportVersion = row.version;
  }

  let kfFileRemovedMessage: string | undefined;

  if (input.workshopId && input.version) {
    const { data: priorDoc } = await fetchWorkshopDocument(supabase, input.workshopId);
    const { data: updated, error: updateError } = await updateWorkshopIfVersion(
      supabase,
      input.workshopId,
      input.version,
      {
        facility_id: input.facilityId,
        organizer,
        own_pricing: ownPricing,
        children: input.children,
        teaching_periods: input.teachingPeriods,
        delivery_date: dates.deliveryDate,
        delivery_end_date: dates.deliveryEndDate,
      },
    );
    if (updateError) {
      return { ok: false, formError: REPORT_SAVE_FAILED };
    }
    if (!updated) {
      return { ok: false, formError: STALE_VERSION_MESSAGE };
    }

    if (input.model === "kf" && priorDoc) {
      await deleteWorkshopDocument(supabase, input.workshopId);
      await supabase.storage.from("lpa-workshop-files").remove([priorDoc.object_key]);
      kfFileRemovedMessage = KF_FILE_REMOVED_MESSAGE;
    }

    if (!reportId) {
      const { data: created, error: reportError } = await insertOpenWorkshopsReport(
        supabase,
        user.id,
        input.reportMonth,
      );
      if (reportError || !created) {
        return { ok: false, formError: REPORT_SAVE_FAILED };
      }
      reportId = created.id;
      reportVersion = created.version;
    }

    return {
      ok: true,
      reportId: reportId!,
      reportVersion: reportVersion!,
      workshopId: updated.id,
      workshopVersion: updated.version,
      kfFileRemovedMessage,
    };
  }

  const workshopId = crypto.randomUUID();
  const { data: inserted, error: insertError } = await insertWorkshop(supabase, {
    id: workshopId,
    trainer_id: user.id,
    facility_id: input.facilityId,
    organizer,
    own_pricing: ownPricing,
    children: input.children,
    teaching_periods: input.teachingPeriods,
    delivery_date: dates.deliveryDate,
    delivery_end_date: dates.deliveryEndDate,
    report_month: input.reportMonth,
    state: "draft",
  });
  if (insertError || !inserted) {
    return { ok: false, formError: REPORT_SAVE_FAILED };
  }

  if (!reportId) {
    const { data: created, error: reportError } = await insertOpenWorkshopsReport(
      supabase,
      user.id,
      input.reportMonth,
    );
    if (reportError || !created) {
      await deleteWorkshopAndDocument(supabase, inserted.id);
      return { ok: false, formError: REPORT_SAVE_FAILED };
    }
    reportId = created.id;
    reportVersion = created.version;
  }

  return {
    ok: true,
    reportId: reportId!,
    reportVersion: reportVersion!,
    workshopId: inserted.id,
    workshopVersion: inserted.version,
  };
}