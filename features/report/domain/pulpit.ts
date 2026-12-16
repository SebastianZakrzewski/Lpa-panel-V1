import { isFacilityLaunchComplete } from "@/features/facilities/domain/facility-launch-completeness";
import { INCOMPLETE_CHIP_LABEL } from "@/features/facilities/domain/facility-messages";
import {
  buildMonthEditorHref,
  buildRaportyHubHref,
  monthTileQueryValue,
} from "@/features/report/domain/moje-warsztaty-routing";
import { reportStageFromStatus } from "@/features/report/domain/moje-warsztaty-months";
import {
  buildSubmitGaps,
  type WorkshopV2SubmitInput,
} from "@/features/report/domain/workshop-report";
import {
  PULPIT_DRAFT_MONTH_PREFIX,
  PULPIT_FIELD_GAPS_PREFIX,
  PULPIT_MISSING_MONTH_PREFIX,
  PULPIT_OPEN_REPORT_LABEL,
  PULPIT_REPORT_HEADING_PREFIX,
  PULPIT_START_REPORT_LABEL,
  PULPIT_STATUS_MISSING,
  STAGE_OPEN_CHIP,
  STAGE_SUBMITTED_CHIP,
} from "@/features/report/domain/report-messages";
import { formatMonthZa } from "@/lib/mail/polish-month-copy";
import { parseMonthStart } from "@/lib/dates/warsaw";

export type PulpitYearCounts = {
  workshops: number;
  children: number;
  facilities: number;
};

export type PulpitFeaturedReport = {
  monthIso: string;
  heading: string;
  statusLabel: string;
  actionHref: string;
  actionLabel: string;
};

export type PulpitWorkshopCountInput = {
  reportMonth: string;
  children: number | null;
  facilityId: string | null;
};

export type PulpitReportByMonth = ReadonlyMap<
  string,
  { status?: string; kind?: string | null }
>;

export type PulpitFacilityGapInput = {
  id: string;
  name: string;
  kind: string | null;
  city: string | null;
  postalCode: string | null;
  voivodeshipCode: string | null;
  archivedAt: string | null;
};

export type PulpitGapRow =
  | {
      id: string;
      kind: "month-missing" | "month-draft";
      href: string;
      monthIso: string;
      primaryText: string;
      actionLabel: string;
    }
  | {
      id: string;
      kind: "draft-fields";
      href: string;
      monthIso: string;
      primaryText: string;
      actionLabel: string;
    }
  | {
      id: string;
      kind: "facility";
      href: string;
      facilityId: string;
      primaryText: string;
      actionLabel: string;
      showIncompleteChip: true;
    };

function pulpitMonthPhrase(monthIso: string): string {
  const { year } = parseMonthStart(monthIso);
  return `${formatMonthZa(monthIso)} ${year}`;
}

function pulpitMonthGenitive(monthIso: string): string {
  const { month } = parseMonthStart(monthIso);
  const genitive = [
    "stycznia",
    "lutego",
    "marca",
    "kwietnia",
    "maja",
    "czerwca",
    "lipca",
    "sierpnia",
    "września",
    "października",
    "listopada",
    "grudnia",
  ];
  return genitive[month - 1] ?? String(month);
}

export function resolvePulpitFeaturedReport(
  year: number,
  obligationMonths: readonly string[],
  reportByMonth: PulpitReportByMonth,
): PulpitFeaturedReport | null {
  const monthsInYear = obligationMonths
    .filter((monthIso) => parseMonthStart(monthIso).year === year)
    .sort((left, right) => right.localeCompare(left));
  if (monthsInYear.length === 0) {
    return null;
  }

  const monthIso =
    monthsInYear.find(
      (candidate) =>
        reportStageFromStatus(reportByMonth.get(candidate)?.status) !== "submitted",
    ) ?? monthsInYear[0]!;
  const stage = reportStageFromStatus(reportByMonth.get(monthIso)?.status);
  const { year: monthYear } = parseMonthStart(monthIso);
  const heading = `${PULPIT_REPORT_HEADING_PREFIX} ${formatMonthZa(monthIso)} ${monthYear}`;
  const hubHref = buildRaportyHubHref({
    year: monthYear,
    monthTile: monthIso,
  });

  if (stage === "open") {
    return {
      monthIso,
      heading,
      statusLabel: STAGE_OPEN_CHIP,
      actionHref: buildMonthEditorHref(monthTileQueryValue(monthIso)),
      actionLabel: PULPIT_OPEN_REPORT_LABEL,
    };
  }

  if (stage === "submitted") {
    return {
      monthIso,
      heading,
      statusLabel: STAGE_SUBMITTED_CHIP,
      actionHref: hubHref,
      actionLabel: PULPIT_OPEN_REPORT_LABEL,
    };
  }

  return {
    monthIso,
    heading,
    statusLabel: PULPIT_STATUS_MISSING,
    actionHref: hubHref,
    actionLabel: PULPIT_START_REPORT_LABEL,
  };
}

export function computePulpitYearCounts(
  year: number,
  workshops: readonly PulpitWorkshopCountInput[],
  reportByMonth: PulpitReportByMonth,
): PulpitYearCounts {
  const contributing = workshops.filter((row) => {
    if (parseMonthStart(row.reportMonth).year !== year) {
      return false;
    }
    const report = reportByMonth.get(row.reportMonth);
    return report?.kind !== "zero";
  });

  const facilityIds = new Set<string>();
  let children = 0;
  for (const row of contributing) {
    children += row.children ?? 0;
    if (row.facilityId) {
      facilityIds.add(row.facilityId);
    }
  }

  return {
    workshops: contributing.length,
    children,
    facilities: facilityIds.size,
  };
}

function fieldGapLabelsForMonth(
  workshops: WorkshopV2SubmitInput[],
  hasZeroChoice: boolean,
): string[] {
  const gaps = buildSubmitGaps({
    workshops,
    hasZeroChoice,
    hasAnyWorkshop: workshops.length > 0,
    includeDeclarationGap: false,
  });

  const labels = new Set<string>();
  for (const gap of gaps) {
    if (gap.kind === "field" || gap.kind === "file") {
      labels.add(gap.missing);
    }
  }
  return [...labels];
}

export type BuildPulpitGapsInput = {
  obligationMonths: readonly string[];
  reportByMonth: PulpitReportByMonth;
  workshopsByMonth: ReadonlyMap<string, WorkshopV2SubmitInput[]>;
  facilities: readonly PulpitFacilityGapInput[];
};

export function buildPulpitGapRows(input: BuildPulpitGapsInput): PulpitGapRow[] {
  const rows: PulpitGapRow[] = [];
  const fieldGapMonths = new Set<string>();

  const obligationSorted = [...input.obligationMonths].sort((left, right) =>
    right.localeCompare(left),
  );

  for (const monthIso of obligationSorted) {
    const stage = reportStageFromStatus(input.reportByMonth.get(monthIso)?.status);
    if (stage === "submitted") {
      continue;
    }

    const year = parseMonthStart(monthIso).year;
    const hubHref = buildRaportyHubHref({
      year,
      monthTile: monthIso,
    });

    if (stage === "open") {
      rows.push({
        id: `month-draft:${monthIso}`,
        kind: "month-draft",
        href: hubHref,
        monthIso,
        primaryText: `${PULPIT_DRAFT_MONTH_PREFIX} ${pulpitMonthPhrase(monthIso)}.`,
        actionLabel: "Otwórz w Raporty",
      });

      const reportKind = input.reportByMonth.get(monthIso)?.kind;
      if (reportKind !== "zero") {
        const workshops = input.workshopsByMonth.get(monthIso) ?? [];
        const fieldLabels = fieldGapLabelsForMonth(workshops, reportKind === "zero");
        if (fieldLabels.length > 0 && !fieldGapMonths.has(monthIso)) {
          fieldGapMonths.add(monthIso);
          const editorHref = buildMonthEditorHref(monthTileQueryValue(monthIso));
          rows.push({
            id: `draft-fields:${monthIso}`,
            kind: "draft-fields",
            href: editorHref,
            monthIso,
            primaryText: `${PULPIT_FIELD_GAPS_PREFIX} ${fieldLabels.join(", ")}.`,
            actionLabel: `Otwórz szkic ${pulpitMonthGenitive(monthIso)}`,
          });
        }
      }
      continue;
    }

    rows.push({
      id: `month-missing:${monthIso}`,
      kind: "month-missing",
      href: hubHref,
      monthIso,
      primaryText: `${PULPIT_MISSING_MONTH_PREFIX} ${pulpitMonthPhrase(monthIso)}.`,
      actionLabel: "Otwórz miesiąc",
    });
  }

  for (const facility of input.facilities) {
    const complete = isFacilityLaunchComplete({
      name: facility.name,
      kind: facility.kind,
      city: facility.city,
      postalCode: facility.postalCode,
      voivodeshipCode: facility.voivodeshipCode,
      archivedAt: facility.archivedAt,
    });
    if (complete) {
      continue;
    }
    rows.push({
      id: `facility:${facility.id}`,
      kind: "facility",
      href: `/facilities/${facility.id}`,
      facilityId: facility.id,
      primaryText: facility.name,
      actionLabel: "Uzupełnij placówkę",
      showIncompleteChip: true,
    });
  }

  return rows;
}

export function mapWorkshopRowToGapInput(
  row: {
    organizer: string | null;
    own_pricing: string | null | undefined;
    teaching_periods: number | null;
    delivery_date: string | null;
    delivery_end_date: string | null;
    funding_source_code: string | null;
    funding_description: string | null;
    group_count: number | null;
    classes: string | null;
    age_from: number | null;
    age_to: number | null;
    children: number | null;
    course_text: string | null;
    facilities:
      | {
          name: string;
          kind: string;
          city: string | null;
          postal_code: string | null;
          voivodeship_code: string | null;
          archived_at: string | null;
        }
      | null;
  },
  label: string,
  hasFile: boolean,
): WorkshopV2SubmitInput {
  const model =
    row.organizer === "foundation"
      ? "kf"
      : row.own_pricing === "paid"
        ? "own_paid"
        : "own_unpaid"; // null organizer treated as own unpaid for gap checks
  const facility = row.facilities;
  return {
    label,
    model,
    hasFile,
    facility: facility
      ? {
          name: facility.name,
          kind: facility.kind,
          city: facility.city,
          postalCode: facility.postal_code,
          voivodeshipCode: facility.voivodeship_code,
          archivedAt: facility.archived_at,
        }
      : {
          name: null,
          kind: null,
          city: null,
          postalCode: null,
          voivodeshipCode: null,
          archivedAt: null,
        },
    facilityName: facility?.name ?? label,
    teachingPeriods: row.teaching_periods,
    deliveryDate: row.delivery_date,
    deliveryEndDate: row.delivery_end_date,
    fundingSourceCode: row.funding_source_code,
    fundingDescription: row.funding_description,
    groupCount: row.group_count,
    classes: row.classes,
    ageFrom: row.age_from,
    ageTo: row.age_to,
    children: row.children,
    courseText: row.course_text,
  };
}

/** Used in gap row UI for facility chip label (re-export for tests). */
export const PULPIT_INCOMPLETE_CHIP_LABEL = INCOMPLETE_CHIP_LABEL;