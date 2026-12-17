import {
  countTrainerWorkshopsInFacilityYear,
} from "@/features/report/domain/facility-workshops-section";
import {
  listOpenMonthsForPicker,
  yearOptionsFromObligationAndWorkshops,
} from "@/features/report/domain/moje-warsztaty-months";
import { parseYearParam } from "@/features/report/domain/moje-warsztaty-routing";
import { classifyTrainerMonths } from "@/features/report/server/classify-trainer-months";
import { listWorkshopsForTrainer } from "@/features/report/repositories/workshops-repository";
import { isFacilityLaunchComplete } from "@/features/facilities/domain/facility-launch-completeness";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { warsawCalendarDate } from "@/lib/dates/warsaw";

export type FacilityWorkshopsSectionData = {
  facilityId: string;
  year: number;
  yearOptions: number[];
  workshopCount: number;
  facilityIncomplete: boolean;
  openMonthsForPicker: string[];
  reportByMonth: Map<string, { status?: string; kind?: string | null }>;
};

export async function loadFacilityWorkshopsSection(
  trainerId: string,
  facility: {
    id: string;
    name: string;
    kind: string;
    city: string;
    postalCode: string;
    voivodeshipCode: string;
    archivedAt: string | null;
  },
  searchParams: { year?: string },
): Promise<FacilityWorkshopsSectionData> {
  const now = new Date();
  const currentYear = warsawCalendarDate(now).year;
  const supabase = await createServerSupabaseClient();

  const [classified, workshopsResult, reportsResult] = await Promise.all([
    classifyTrainerMonths(trainerId),
    listWorkshopsForTrainer(supabase, trainerId),
    supabase.from("monthly_reports").select("month, status, kind").eq("trainer_id", trainerId),
  ]);

  const workshops = workshopsResult.data ?? [];
  const reports = reportsResult.data ?? [];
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

  const workshopInputs = workshops.map((row) => ({
    reportMonth: row.report_month,
    facilityId: row.facility_id,
  }));

  const workshopCount = countTrainerWorkshopsInFacilityYear(
    workshopInputs,
    facility.id,
    year,
  );

  const openMonthsForPicker = listOpenMonthsForPicker(obligationMonths, reportByMonth, now);

  const facilityIncomplete = !isFacilityLaunchComplete({
    name: facility.name,
    kind: facility.kind,
    city: facility.city,
    postalCode: facility.postalCode,
    voivodeshipCode: facility.voivodeshipCode,
    archivedAt: facility.archivedAt,
  });

  return {
    facilityId: facility.id,
    year,
    yearOptions,
    workshopCount,
    facilityIncomplete,
    openMonthsForPicker,
    reportByMonth: new Map(
      [...reportByMonth.entries()].map(([month, value]) => [
        month,
        { status: value.status, kind: value.kind },
      ]),
    ),
  };
}