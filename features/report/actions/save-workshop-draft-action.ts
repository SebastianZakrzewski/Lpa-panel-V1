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
  fetchMonthlyReportForTrainerMonth,
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import {
  deleteWorkshopDocument,
  fetchWorkshopDocument,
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

  let reportId = input.reportId;
  let reportVersion = input.reportVersion;

  if (reportId) {
    const { data: existingReport, error } = await fetchMonthlyReportForTrainerMonth(
      supabase,
      user.id,
      input.reportMonth,
    );
    if (error || !existingReport || existingReport.id !== reportId) {
      return { ok: false, formError: NOT_FOUND_MESSAGE };
    }
    if (existingReport.status === "submitted") {
      return { ok: false, formError: NOT_FOUND_MESSAGE };
    }
    reportVersion = existingReport.version;
  } else {
    const { data: existingReport } = await fetchMonthlyReportForTrainerMonth(
      supabase,
      user.id,
      input.reportMonth,
    );
    if (existingReport) {
      if (existingReport.status === "submitted") {
        return { ok: false, formError: NOT_FOUND_MESSAGE };
      }
      reportId = existingReport.id;
      reportVersion = existingReport.version;
    } else {
      const { data: created, error: insertError } = await insertOpenWorkshopsReport(
        supabase,
        user.id,
        input.reportMonth,
      );
      if (insertError || !created) {
        return { ok: false, formError: REPORT_SAVE_FAILED };
      }
      reportId = created.id;
      reportVersion = created.version;
    }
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
        foundation_hours: null,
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

    return {
      ok: true,
      reportId,
      reportVersion,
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
    state: "draft",
  });
  if (insertError || !inserted) {
    return { ok: false, formError: REPORT_SAVE_FAILED };
  }

  return {
    ok: true,
    reportId,
    reportVersion,
    workshopId: inserted.id,
    workshopVersion: inserted.version,
  };
}