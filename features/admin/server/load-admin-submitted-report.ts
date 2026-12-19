import {
  formatLicencePln,
  isLicenceLineApplicable,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";
import {
  fetchSubmittedMonthlyReportById,
  fetchWorkshopDocumentMeta,
  listSubmittedWorkshopsForReportMonth,
} from "@/features/admin/repositories/admin-report-read-repository";
import { trainerAdminDisplayName } from "@/features/admin/domain/trainer-admin-display-name";
import { fetchTrainerCompanyName } from "@/features/report/repositories/monthly-reports-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminSubmittedWorkshopView = {
  id: string;
  facilityName: string;
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
  deliveryDate: string | null;
  deliveryEndDate: string | null;
  feeLine: string;
  documentName: string | null;
  objectKey: string | null;
};

export type AdminSubmittedReportView =
  | {
      ok: true;
      reportId: string;
      trainerId: string;
      month: string;
      reportKind: "workshops" | "zero";
      companyName: string | null;
      trainerDisplayName: string;
      workshops: AdminSubmittedWorkshopView[];
    }
  | { ok: false; reason: "not-found" | "read-error" };

function mapOrganizerToModel(
  organizer: string | null,
  ownPricing: string | null,
): WorkshopModelKey {
  if (organizer === "foundation") {
    return "kf";
  }
  if (ownPricing === "paid") {
    return "own_paid";
  }
  return "own_unpaid";
}

export async function loadAdminSubmittedReport(
  reportId: string,
): Promise<AdminSubmittedReportView> {
  const supabase = await createServerSupabaseClient();
  const { data: report, error: reportError } = await fetchSubmittedMonthlyReportById(
    supabase,
    reportId,
  );
  if (reportError) {
    return { ok: false, reason: "read-error" };
  }
  if (!report) {
    return { ok: false, reason: "not-found" };
  }

  const { data: trainer, error: trainerError } = await fetchTrainerCompanyName(
    supabase,
    report.trainer_id,
  );
  if (trainerError) {
    return { ok: false, reason: "read-error" };
  }

  const workshops: AdminSubmittedWorkshopView[] = [];
  if (report.kind === "workshops") {
    const { data: workshopRows, error: workshopError } =
      await listSubmittedWorkshopsForReportMonth(
        supabase,
        report.trainer_id,
        report.month,
      );
    if (workshopError) {
      return { ok: false, reason: "read-error" };
    }

    for (const w of workshopRows ?? []) {
      const { data: facility } = await supabase
        .from("facilities")
        .select("name")
        .eq("id", w.facility_id ?? "")
        .maybeSingle();

      const { data: doc } = await fetchWorkshopDocumentMeta(supabase, w.id);

      const model = mapOrganizerToModel(w.organizer, w.own_pricing);
      const feeLine = isLicenceLineApplicable(model)
        ? formatLicencePln(w.frozen_amount_grosz ?? null)
        : "";

      workshops.push({
        id: w.id,
        facilityName: facility?.name ?? "",
        model,
        children: w.children,
        teachingPeriods: w.teaching_periods,
        deliveryDate: w.delivery_date,
        deliveryEndDate: w.delivery_end_date,
        feeLine,
        documentName: doc?.original_name ?? null,
        objectKey: doc?.object_key ?? null,
      });
    }
  }

  return {
    ok: true,
    reportId: report.id,
    trainerId: report.trainer_id,
    month: report.month,
    reportKind: report.kind as "workshops" | "zero",
    companyName: trainer?.company_name ?? null,
    trainerDisplayName: trainerAdminDisplayName({
      settlementKind: trainer?.settlement_kind ?? null,
      firstName: trainer?.first_name ?? null,
      lastName: trainer?.last_name ?? null,
      companyName: trainer?.company_name ?? null,
      email: trainer?.email ?? null,
    }),
    workshops,
  };
}