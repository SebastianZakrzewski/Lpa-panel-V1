import {
  aggregateSummarySums,
  stageForExportSummary,
} from "@/features/admin/domain/admin-export-workbook";
import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";
import { formatLicencePln } from "@/features/report/domain/workshop-report";

type SummaryWorkshop = {
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
  frozenGrosz: number | null;
};

/** Aligns with summary export / `aggregateSummarySums` (`—` vs `0,00 zł`). */
export function formatAdminLicenceCellLabel(
  report: { kind: string; status: string } | null | undefined,
  workshops: SummaryWorkshop[],
): string {
  const stage = stageForExportSummary(report);
  const { licenceSum } = aggregateSummarySums(workshops, stage);
  if (licenceSum === "") {
    return "—";
  }
  return formatLicencePln(Math.round(licenceSum * 100));
}