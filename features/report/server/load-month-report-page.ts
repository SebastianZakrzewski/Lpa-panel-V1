import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  buildSubmitGaps,
  formatLicencePln,
  isLicenceLineApplicable,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";
import {
  fetchMonthlyReportForTrainerMonth,
  fetchTrainerCompanyName,
} from "@/features/report/repositories/monthly-reports-repository";
import {
  callLicenceAmount,
  listWorkshopsForTrainerMonth,
} from "@/features/report/repositories/workshops-repository";
import type { MonthTiming } from "@/features/report/domain/classify-months";
import { isMonthReportSubmitEnabled } from "@/features/report/domain/month-report-submit";
import { classifyTrainerMonth } from "@/features/report/server/classify-trainer-months";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type WorkshopViewModel = {
  id: string;
  version: number;
  facilityId: string;
  facilityName: string;
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
  deliveryDate: string;
  licenceLine: string | null;
  documentName: string | null;
};

export type MonthReportPageData = {
  month: string;
  reportId: string | null;
  reportVersion: number | null;
  reportKind: "workshops" | "zero" | null;
  status: "missing" | "open" | "submitted";
  companyReminder: boolean;
  workshops: WorkshopViewModel[];
  gaps: ReturnType<typeof buildSubmitGaps>;
  submitEnabled: boolean;
  submittedMessage: boolean;
  submittedIsZero: boolean;
  monthTiming: MonthTiming;
};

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

export async function loadMonthReportPage(
  trainerId: string,
  month: string,
): Promise<MonthReportPageData> {
  const supabase = await createServerSupabaseClient();

  const [{ data: company }, { data: report }, { data: workshops }] = await Promise.all([
    fetchTrainerCompanyName(supabase, trainerId),
    fetchMonthlyReportForTrainerMonth(supabase, trainerId, month),
    listWorkshopsForTrainerMonth(supabase, trainerId, month),
  ]);

  const companyReminder = !company?.company_name?.trim();

  if (report?.trainer_id && report.trainer_id !== trainerId) {
    throw new Error("forbidden");
  }

  const status = report?.status === "submitted" ? "submitted" : report ? "open" : "missing";
  const reportKind =
    report?.kind === "zero" || report?.kind === "workshops" ? report.kind : null;
  const hasZeroChoice = reportKind === "zero";

  const workshopRows = workshops ?? [];

  const workshopModels: WorkshopViewModel[] = [];
  const gapInputs: Parameters<typeof buildSubmitGaps>[0]["workshops"] = [];

  for (const w of workshopRows) {
    const { data: facility } = await supabase
      .from("facilities")
      .select("name, kind, city, postal_code, phone, email")
      .eq("id", w.facility_id ?? "")
      .maybeSingle();

    const { data: doc } = await supabase
      .from("workshop_documents")
      .select("original_name")
      .eq("workshop_id", w.id)
      .maybeSingle();

    const model = mapOrganizerToModel(w.organizer, w.own_pricing);
    let licenceLine: string | null = null;
    if (isLicenceLineApplicable(model) && status !== "submitted") {
      const { data: amount } = await callLicenceAmount(supabase, w.id);
      licenceLine = formatLicencePln(typeof amount === "number" ? amount : null);
    } else if (isLicenceLineApplicable(model) && status === "submitted") {
      licenceLine = formatLicencePln(w.frozen_amount_grosz ?? null);
    }

    workshopModels.push({
      id: w.id,
      version: w.version,
      facilityId: w.facility_id ?? "",
      facilityName: facility?.name ?? "",
      model,
      children: w.children,
      teachingPeriods: w.teaching_periods,
      deliveryDate: w.delivery_date,
      licenceLine,
      documentName: doc?.original_name ?? null,
    });

    const assessed = facility
      ? assessFacility({
          name: facility.name,
          kind: facility.kind,
          city: facility.city ?? "",
          postalCode: facility.postal_code ?? "",
          phone: facility.phone ?? "",
          email: facility.email ?? "",
        })
      : null;

    gapInputs.push({
      id: w.id,
      label: facility?.name ?? "Warsztat",
      model,
      hasFile: Boolean(doc),
      facility: {
        name: assessed?.ok ? assessed.fields.name : null,
        kind: assessed?.ok ? assessed.fields.kind : null,
        city: assessed?.ok ? assessed.fields.city : null,
        postalCode: assessed?.ok ? assessed.fields.postalCode : null,
        phone: assessed?.ok ? assessed.fields.phone : null,
        email: assessed?.ok ? assessed.fields.email : null,
      },
    });
  }

  const gaps = buildSubmitGaps({
    workshops: gapInputs,
    hasZeroChoice,
    hasAnyWorkshop: workshopRows.length > 0,
  });

  const classified = await classifyTrainerMonth(trainerId, month);
  if (!classified) {
    throw new Error("not_found");
  }

  return {
    month,
    reportId: report?.id ?? null,
    reportVersion: report?.version ?? null,
    reportKind,
    status,
    companyReminder,
    workshops: workshopModels,
    gaps,
    submitEnabled: isMonthReportSubmitEnabled(status, gaps),
    submittedMessage: status === "submitted",
    submittedIsZero: status === "submitted" && reportKind === "zero",
    monthTiming: classified.timing,
  };
}