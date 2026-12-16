import {
  buildPulpitGapRows,
  buildPulpitSidebarWorkshops,
  computePulpitMonthCounts,
  computePulpitYearCounts,
  formatPulpitGreeting,
  formatPulpitTodayLine,
  mapWorkshopRowToGapInput,
  resolvePulpitFeaturedReport,
  type PulpitFeaturedReport,
  type PulpitGapRow,
  type PulpitSidebarWorkshop,
  type PulpitYearCounts,
} from "@/features/report/domain/pulpit";
import { parseYearParam } from "@/features/report/domain/moje-warsztaty-routing";
import { yearOptionsFromObligationAndWorkshops } from "@/features/report/domain/moje-warsztaty-months";
import {
  listWorkshopsForTrainerPulpit,
} from "@/features/report/repositories/workshops-repository";
import { readOwnTrainerFirstName } from "@/features/account/repositories/trainer-profile-repository";
import { classifyTrainerMonths } from "@/features/report/server/classify-trainer-months";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { warsawCalendarDate } from "@/lib/dates/warsaw";

import type { WorkshopV2SubmitInput } from "@/features/report/domain/workshop-report";

export type PulpitPageData = {
  year: number;
  yearOptions: number[];
  greeting: string;
  todayLine: string;
  counts: PulpitYearCounts;
  featuredReport: PulpitFeaturedReport | null;
  featuredMonthCounts: PulpitYearCounts | null;
  gapRows: PulpitGapRow[];
  sidebarWorkshops: PulpitSidebarWorkshop[];
};

export async function loadPulpitPage(
  trainerId: string,
  searchParams: { year?: string },
): Promise<PulpitPageData> {
  const now = new Date();
  const currentYear = warsawCalendarDate(now).year;

  const supabase = await createServerSupabaseClient();
  const [
    classified,
    workshopsResult,
    reportsResult,
    facilitiesResult,
    documentsResult,
    trainerFirstName,
  ] = await Promise.all([
      classifyTrainerMonths(trainerId),
      listWorkshopsForTrainerPulpit(supabase, trainerId),
      supabase
        .from("monthly_reports")
        .select("month, status, kind")
        .eq("trainer_id", trainerId),
      supabase
        .from("facilities")
        .select("id, name, kind, city, postal_code, voivodeship_code, archived_at")
        .eq("owner_trainer_id", trainerId)
        .is("archived_at", null)
        .order("name", { ascending: true }),
      supabase.from("workshop_documents").select("workshop_id"),
      readOwnTrainerFirstName(supabase, trainerId),
    ]);

  const workshops = workshopsResult.data ?? [];
  const reports = reportsResult.data ?? [];
  const facilities = facilitiesResult.data ?? [];
  const documentWorkshopIds = new Set(
    (documentsResult.data ?? []).map((row) => row.workshop_id),
  );

  const obligationMonths = classified.map((entry) => entry.month);
  const reportByMonth = new Map(
    reports.map((row) => [row.month, { status: row.status, kind: row.kind }] as const),
  );

  const yearOptions = yearOptionsFromObligationAndWorkshops(
    obligationMonths,
    workshops.map((row) => row.report_month),
  );
  const defaultYear = yearOptions.includes(currentYear)
    ? currentYear
    : (yearOptions[0] ?? currentYear);
  const year = parseYearParam(searchParams.year, defaultYear);

  const counts = computePulpitYearCounts(
    year,
    workshops.map((row) => ({
      reportMonth: row.report_month,
      children: row.children,
      facilityId: row.facility_id,
    })),
    reportByMonth,
  );

  const workshopsByMonth = new Map<string, WorkshopV2SubmitInput[]>();
  const workshopsByMonthRaw = new Map<string, typeof workshops>();
  for (const workshop of workshops) {
    const bucket = workshopsByMonthRaw.get(workshop.report_month) ?? [];
    bucket.push(workshop);
    workshopsByMonthRaw.set(workshop.report_month, bucket);
  }

  for (const [monthIso, monthWorkshops] of workshopsByMonthRaw) {
    workshopsByMonth.set(
      monthIso,
      monthWorkshops.map((row, index) =>
        mapWorkshopRowToGapInput(
          {
            organizer: row.organizer,
            own_pricing: row.own_pricing,
            teaching_periods: row.teaching_periods,
            delivery_date: row.delivery_date,
            delivery_end_date: row.delivery_end_date,
            funding_source_code: row.funding_source_code,
            funding_description: row.funding_description,
            group_count: row.group_count,
            classes: row.classes,
            age_from: row.age_from,
            age_to: row.age_to,
            children: row.children,
            course_text: row.course_text,
            facilities:
              (row.facilities as {
                name: string;
                kind: string;
                city: string | null;
                postal_code: string | null;
                voivodeship_code: string | null;
                archived_at: string | null;
              } | null) ?? null,
          },
          `Warsztat ${index + 1}`,
          documentWorkshopIds.has(row.id),
        ),
      ),
    );
  }

  const gapRows = buildPulpitGapRows({
    obligationMonths,
    reportByMonth,
    workshopsByMonth,
    facilities: facilities.map((row) => ({
      id: row.id,
      name: row.name,
      kind: row.kind,
      city: row.city,
      postalCode: row.postal_code,
      voivodeshipCode: row.voivodeship_code,
      archivedAt: row.archived_at,
    })),
  });

  const featuredReport = resolvePulpitFeaturedReport(year, obligationMonths, reportByMonth);
  const workshopCountInputs = workshops.map((row) => ({
    reportMonth: row.report_month,
    children: row.children,
    facilityId: row.facility_id,
  }));

  const featuredMonthCounts = featuredReport
    ? computePulpitMonthCounts(
        featuredReport.monthIso,
        workshopCountInputs,
        reportByMonth,
      )
    : null;

  const sidebarWorkshops = buildPulpitSidebarWorkshops(
    year,
    workshops.map((row) => {
      const facility = row.facilities as { name: string; city: string | null } | null;
      return {
        id: row.id,
        reportMonth: row.report_month,
        deliveryDate: row.delivery_date,
        children: row.children,
        facilityName: facility?.name ?? "Placówka",
        facilityCity: facility?.city ?? null,
      };
    }),
    now,
  );

  return {
    year,
    yearOptions,
    greeting: formatPulpitGreeting(trainerFirstName),
    todayLine: formatPulpitTodayLine(now),
    counts,
    featuredReport,
    featuredMonthCounts,
    gapRows,
    sidebarWorkshops,
  };
}