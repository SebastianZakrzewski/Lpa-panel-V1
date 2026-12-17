import { polishPlural } from "@/features/report/domain/moje-warsztaty-months";
import { parseMonthStart } from "@/lib/dates/warsaw";

export function countTrainerWorkshopsInFacilityYear(
  workshops: readonly { reportMonth: string; facilityId: string | null }[],
  facilityId: string,
  year: number,
): number {
  return workshops.filter((row) => {
    if (row.facilityId !== facilityId) {
      return false;
    }
    return parseMonthStart(row.reportMonth).year === year;
  }).length;
}

export function formatFacilityYearWorkshopCount(count: number, year: number): string {
  return polishPlural(
    count,
    `1 warsztat w ${year}`,
    `${count} warsztaty w ${year}`,
    `${count} warsztatów w ${year}`,
  );
}

export function buildTrainerFacilityDetailHref(facilityId: string, year: number): string {
  return `/facilities/${facilityId}?year=${year}`;
}