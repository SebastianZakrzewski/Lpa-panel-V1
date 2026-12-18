import {
  defaultSelectedMonthInYear,
  isFutureCalendarMonth,
  listCalendarMonthsInYear,
  listOpenMonthsForPicker,
  reportStageFromStatus,
  yearOptionsFromObligationAndWorkshops,
  type ReportStage,
} from "@/features/report/domain/moje-warsztaty-months";
import {
  highlightedDatesForWorkshops,
  type WorkshopCalendarSource,
} from "@/features/report/domain/moje-warsztaty-calendar";
import {
  filterWorkshopListRows,
  mapWorkshopListRow,
  type TrainerWorkshopListRowInput,
  type TrainerWorkshopListRowView,
} from "@/features/report/domain/moje-warsztaty-workshop-list";
import {
  mapWorkshopDetail,
  type WorkshopDetailView,
} from "@/features/report/domain/moje-warsztaty-workshop-detail";
import {
  parseCalendarMonthParam,
  parseMonthTileParam,
  parseMojeWarsztatyTab,
  parseWorkshopDetailParam,
  parseYearParam,
  type MojeWarsztatyTab,
} from "@/features/report/domain/moje-warsztaty-routing";
import {
  formatWorkshopTerminRange,
  MODEL_SELECT_LABELS,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";
import { classifyTrainerMonthsFromReportRows } from "@/features/report/server/classify-trainer-months";
import { listWorkshopsForTrainer } from "@/features/report/repositories/workshops-repository";
import { getRequestServerSupabaseClient } from "@/lib/supabase/request-client";
import { parseMonthStart, warsawCalendarDate } from "@/lib/dates/warsaw";

function workshopHasDocument(
  docs: { workshop_id: string }[] | { workshop_id: string } | null,
): boolean {
  if (Array.isArray(docs)) {
    return docs.length > 0;
  }
  return Boolean(docs);
}

export type MojeWarsztatyHubMonthTile = {
  monthIso: string;
  monthShortLabel: string;
  stage: ReportStage;
  reportKind: string | null;
  workshopCount: number;
  childrenSum: number;
  isFuture: boolean;
  inObligation: boolean;
  openForAdd: boolean;
};

export type MojeWarsztatyHubPanelWorkshop = {
  id: string;
  label: string;
  facilityName: string;
  terminLabel: string;
  modelLabel: string;
  editorMonthYm: string;
  detail: WorkshopDetailView;
};

export type MojeWarsztatyHubData = {
  tab: MojeWarsztatyTab;
  year: number;
  yearOptions: number[];
  selectedMonthIso: string | null;
  facilityFilter: string | null;
  facilities: { id: string; name: string }[];
  monthTiles: MojeWarsztatyHubMonthTile[];
  selectedPanel:
    | {
        monthIso: string;
        stage: ReportStage;
        reportKind: string | null;
        workshopCount: number;
        childrenSum: number;
        openForAdd: boolean;
        workshops: MojeWarsztatyHubPanelWorkshop[];
      }
    | null;
  listRows: TrainerWorkshopListRowView[];
  calendarMonthYm: string;
  calendarSources: WorkshopCalendarSource[];
  calendarHighlightCount: number;
  selectedWorkshop: WorkshopDetailView | null;
  openMonthsForPicker: string[];
  reportRows: { month: string; status?: string; kind?: string | null }[];
  now: Date;
};

function monthShortLabel(monthIso: string): string {
  const title = parseMonthStart(monthIso);
  const names = [
    "Styczeń",
    "Luty",
    "Marzec",
    "Kwiecień",
    "Maj",
    "Czerwiec",
    "Lipiec",
    "Sierpień",
    "Wrzesień",
    "Październik",
    "Listopad",
    "Grudzień",
  ];
  return names[title.month - 1] ?? String(title.month);
}

export type TrainerHubSurface = "reports" | "workshops";

export async function loadRaportyHub(
  trainerId: string,
  searchParams: {
    year?: string;
    tile?: string;
  },
): Promise<MojeWarsztatyHubData> {
  return loadMojeWarsztatyHub(
    trainerId,
    { year: searchParams.year, month: searchParams.tile },
    "reports",
  );
}

export async function loadMojeWarsztatyHub(
  trainerId: string,
  searchParams: {
    tab?: string;
    year?: string;
    month?: string;
    facility?: string;
    workshop?: string;
    calMonth?: string;
  },
  surface: TrainerHubSurface = "workshops",
): Promise<MojeWarsztatyHubData> {
  const now = new Date();
  const currentYear = warsawCalendarDate(now).year;
  const tab: MojeWarsztatyTab = parseMojeWarsztatyTab(searchParams.tab, surface);
  const preferredTile = parseMonthTileParam(searchParams.month);
  const workshopId = parseWorkshopDetailParam(searchParams.workshop);
  const facilityFilter =
    searchParams.facility && searchParams.facility.length > 0
      ? searchParams.facility
      : null;

  const supabase = await getRequestServerSupabaseClient();
  const [reportsResult, workshopsResult, facilitiesResult] = await Promise.all([
    supabase
      .from("monthly_reports")
      .select("month, status, kind, submitted_at")
      .eq("trainer_id", trainerId),
    listWorkshopsForTrainer(supabase, trainerId),
    supabase
      .from("facilities")
      .select("id, name")
      .eq("owner_trainer_id", trainerId)
      .is("archived_at", null)
      .order("name", { ascending: true }),
  ]);

  const workshops = workshopsResult.data ?? [];
  const reports = reportsResult.data ?? [];
  const classified = await classifyTrainerMonthsFromReportRows(
    trainerId,
    reports.map((row) => ({ month: row.month, submitted_at: row.submitted_at })),
    supabase,
  );
  const facilities = (facilitiesResult.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
  }));

  const obligationMonths = classified.map((entry) => entry.month);
  const obligationSet = new Set(obligationMonths);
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
  const calendarMonthYm = parseCalendarMonthParam(searchParams.calMonth, year);
  const obligationInYear = obligationMonths.filter(
    (monthIso) => parseMonthStart(monthIso).year === year,
  );

  const selectedMonthIso = defaultSelectedMonthInYear(
    year,
    obligationInYear,
    preferredTile,
    now,
  );

  const workshopsByMonth = new Map<string, typeof workshops>();
  for (const workshop of workshops) {
    const bucket = workshopsByMonth.get(workshop.report_month) ?? [];
    bucket.push(workshop);
    workshopsByMonth.set(workshop.report_month, bucket);
  }

  const openMonthsForPicker = listOpenMonthsForPicker(obligationMonths, reportByMonth, now);

  const monthTiles: MojeWarsztatyHubMonthTile[] = listCalendarMonthsInYear(year).map(
    (monthIso) => {
      const report = reportByMonth.get(monthIso);
      const stage = reportStageFromStatus(report?.status);
      const monthWorkshops = workshopsByMonth.get(monthIso) ?? [];
      const workshopCount = monthWorkshops.length;
      const childrenSum = monthWorkshops.reduce(
        (sum, row) => sum + (row.children ?? 0),
        0,
      );
      const isFuture = isFutureCalendarMonth(monthIso, now);
      const inObligation = obligationSet.has(monthIso);
      return {
        monthIso,
        monthShortLabel: monthShortLabel(monthIso),
        stage,
        reportKind: report?.kind ?? null,
        workshopCount,
        childrenSum,
        isFuture,
        inObligation,
        openForAdd: inObligation && !isFuture && (stage === "missing" || stage === "open"),
      };
    },
  );

  let selectedPanel: MojeWarsztatyHubData["selectedPanel"] = null;
  if (selectedMonthIso && tab === "month") {
    const report = reportByMonth.get(selectedMonthIso);
    const stage = reportStageFromStatus(report?.status);
    const monthWorkshops = workshopsByMonth.get(selectedMonthIso) ?? [];
    selectedPanel = {
      monthIso: selectedMonthIso,
      stage,
      reportKind: report?.kind ?? null,
      workshopCount: monthWorkshops.length,
      childrenSum: monthWorkshops.reduce((sum, row) => sum + (row.children ?? 0), 0),
      openForAdd:
        obligationSet.has(selectedMonthIso) &&
        !monthTiles.find((tile) => tile.monthIso === selectedMonthIso)?.isFuture &&
        (stage === "missing" || stage === "open"),
      workshops: monthWorkshops.map((row, index) => {
        const modelKey: WorkshopModelKey =
          row.organizer === "foundation"
            ? "kf"
            : row.own_pricing === "paid"
              ? "own_paid"
              : "own_unpaid";
        return {
          id: row.id,
          label: `Warsztat ${index + 1}`,
          facilityName: (row.facilities as { name: string } | null)?.name ?? "—",
          terminLabel: formatWorkshopTerminRange(row.delivery_date, row.delivery_end_date),
          modelLabel: MODEL_SELECT_LABELS[modelKey],
          editorMonthYm: row.report_month.slice(0, 7),
          detail: mapWorkshopDetail({
            id: row.id,
            reportMonth: row.report_month,
            facilityName: (row.facilities as { name: string } | null)?.name ?? "—",
            deliveryDate: row.delivery_date,
            deliveryEndDate: row.delivery_end_date,
            organizer: row.organizer,
            ownPricing: row.own_pricing,
            children: row.children,
            reportStatus: report?.status,
            hasConfirmationFile: workshopHasDocument(row.workshop_documents),
          }),
        };
      }),
    };
  }

  type TrainerWorkshopRow = (typeof workshops)[number];
  function hasWorkshopDocument(row: TrainerWorkshopRow): boolean {
    const docs = row.workshop_documents as { workshop_id: string }[] | { workshop_id: string } | null;
    if (Array.isArray(docs)) {
      return docs.length > 0;
    }
    return Boolean(docs);
  }

  const listInputs: TrainerWorkshopListRowInput[] = workshops.map((row) => ({
    id: row.id,
    reportMonth: row.report_month,
    facilityId: row.facility_id,
    facilityName: (row.facilities as { name: string } | null)?.name ?? "—",
    deliveryDate: row.delivery_date,
    deliveryEndDate: row.delivery_end_date,
    organizer: row.organizer,
    ownPricing: row.own_pricing,
    reportStatus: reportByMonth.get(row.report_month)?.status,
  }));

  const filteredInputs = filterWorkshopListRows(listInputs, year, facilityFilter);
  const listRows = filteredInputs.map(mapWorkshopListRow);

  const calendarSources: WorkshopCalendarSource[] = filteredInputs.map((row) => ({
    id: row.id,
    deliveryDate: row.deliveryDate,
    deliveryEndDate: row.deliveryEndDate,
  }));
  const calendarHighlightCount = highlightedDatesForWorkshops(calendarSources).length;

  let selectedWorkshop: WorkshopDetailView | null = null;
  if (workshopId) {
    const match = workshops.find((row) => row.id === workshopId);
    if (match) {
      const inScope = filterWorkshopListRows(
        [
          {
            id: match.id,
            reportMonth: match.report_month,
            facilityId: match.facility_id,
            facilityName: (match.facilities as { name: string } | null)?.name ?? "—",
            deliveryDate: match.delivery_date,
            deliveryEndDate: match.delivery_end_date,
            organizer: match.organizer,
            ownPricing: match.own_pricing,
            reportStatus: reportByMonth.get(match.report_month)?.status,
          },
        ],
        year,
        facilityFilter,
      );
      if (inScope.length === 1) {
        selectedWorkshop = mapWorkshopDetail({
          id: match.id,
          reportMonth: match.report_month,
          facilityName: (match.facilities as { name: string } | null)?.name ?? "—",
          deliveryDate: match.delivery_date,
          deliveryEndDate: match.delivery_end_date,
          organizer: match.organizer,
          ownPricing: match.own_pricing,
          children: match.children,
          reportStatus: reportByMonth.get(match.report_month)?.status,
          hasConfirmationFile: hasWorkshopDocument(match),
        });
      }
    }
  }

  return {
    tab,
    year,
    yearOptions,
    selectedMonthIso: tab === "month" ? selectedMonthIso : null,
    facilityFilter,
    facilities,
    monthTiles,
    selectedPanel,
    listRows,
    calendarMonthYm,
    calendarSources,
    calendarHighlightCount,
    selectedWorkshop,
    openMonthsForPicker,
    reportRows: reports.map((row) => ({
      month: row.month,
      status: row.status,
      kind: row.kind,
    })),
    now,
  };
}