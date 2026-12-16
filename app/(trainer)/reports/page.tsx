import { notFound } from "next/navigation";

import { PanelBreadcrumb } from "@/features/account/components/panel-breadcrumb";
import { MonthReportEditor } from "@/features/report/components/month-report-editor";
import { RaportyHub } from "@/features/report/components/raporty-hub";
import {
  buildMojeWarsztatyHubHref,
  buildRaportyHubHref,
  isMonthEditorRoute,
  parseMonthEditorReturnTo,
  parseNewWorkshopParam,
} from "@/features/report/domain/moje-warsztaty-routing";
import { isFacilityLaunchComplete } from "@/features/facilities/domain/facility-launch-completeness";
import {
  MOJE_WARSZTATY_PAGE_TITLE,
  RAPORTY_PAGE_TITLE,
} from "@/features/report/domain/report-messages";
import { listFundingSources } from "@/features/report/repositories/dictionaries-repository";
import { loadMonthReportPage } from "@/features/report/server/load-month-report-page";
import { loadRaportyHub } from "@/features/report/server/load-moje-warsztaty-hub";
import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseMonthStart } from "@/lib/dates/warsaw";

function parseMonthParam(raw: string | undefined): string | null {
  if (!raw || !/^\d{4}-\d{2}$/.test(raw)) {
    return null;
  }
  return `${raw}-01`;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    month?: string;
    tile?: string;
    year?: string;
    newWorkshop?: string;
    facility?: string;
    returnTo?: string;
  }>;
}) {
  const session = await guardTrainerMonthsPage();
  const params = await searchParams;

  if (!isMonthEditorRoute(params)) {
    const hub = await loadRaportyHub(session.userId, params);
    const reportByMonth = new Map(
      hub.reportRows.map((row) => [row.month, { status: row.status, kind: row.kind }] as const),
    );
    return (
      <div className="mx-auto w-full max-w-6xl">
        <RaportyHub data={hub} reportByMonth={reportByMonth} />
      </div>
    );
  }

  const month = parseMonthParam(params.month);
  if (!month) {
    notFound();
  }

  let data;
  try {
    data = await loadMonthReportPage(session.userId, month);
  } catch {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const [{ data: facilities }, { data: fundingSources }] = await Promise.all([
    supabase
      .from("facilities")
      .select("id, name, kind, city, postal_code, voivodeship_code, archived_at")
      .eq("owner_trainer_id", session.userId)
      .is("archived_at", null)
      .order("name", { ascending: true }),
    listFundingSources(supabase),
  ]);

  const monthYear = parseMonthStart(month).year;
  const returnTo = parseMonthEditorReturnTo(params.returnTo);
  const hubBackHref =
    returnTo === "months"
      ? buildMojeWarsztatyHubHref({ year: monthYear })
      : buildRaportyHubHref({
          year: monthYear,
          monthTile: month,
        });
  const hubBackLabel =
    returnTo === "months" ? MOJE_WARSZTATY_PAGE_TITLE : RAPORTY_PAGE_TITLE;

  return (
    <div className="space-y-4">
      <PanelBreadcrumb
        items={[
          { label: hubBackLabel, href: hubBackHref },
          { label: formatPolishMonthTitle(month) },
        ]}
      />
      <h1 className="text-display-xs font-semibold text-primary">
        {data.submittedMessage ? "Raport" : formatPolishMonthTitle(month)}
      </h1>
      <MonthReportEditor
        data={data}
        autoOpenNewWorkshop={parseNewWorkshopParam(params.newWorkshop)}
        returnTo={returnTo}
        preselectedFacilityId={
          params.facility &&
          (facilities ?? []).some((facility) => facility.id === params.facility)
            ? params.facility
            : undefined
        }
        facilities={(facilities ?? []).map((f) => ({
          id: f.id,
          name: f.name,
          incomplete: !isFacilityLaunchComplete({
            name: f.name,
            kind: f.kind,
            city: f.city,
            postalCode: f.postal_code,
            voivodeshipCode: f.voivodeship_code,
            archivedAt: f.archived_at,
          }),
        }))}
        fundingSources={(fundingSources ?? []).map((row) => ({
          code: row.code,
          label: row.label,
          requiresDescription: row.requires_description,
        }))}
      />
    </div>
  );
}