import { notFound } from "next/navigation";

import { PanelBreadcrumb } from "@/features/account/components/panel-breadcrumb";
import { MonthReportEditor } from "@/features/report/components/month-report-editor";
import { TrainerMonthsObligations } from "@/features/report/components/trainer-months-obligations";
import { EMPTY_OBLIGATION_MONTHS } from "@/features/report/domain/report-messages";
import { isFacilityLaunchComplete } from "@/features/facilities/domain/facility-launch-completeness";
import { listFundingSources } from "@/features/report/repositories/dictionaries-repository";
import { loadMonthReportPage } from "@/features/report/server/load-month-report-page";
import { classifyTrainerMonths } from "@/features/report/server/classify-trainer-months";
import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function parseMonthParam(raw: string | undefined): string | null {
  if (!raw || !/^\d{4}-\d{2}$/.test(raw)) {
    return null;
  }
  return `${raw}-01`;
}

function reportStage(
  status: string | undefined,
): "missing" | "open" | "submitted" {
  if (status === "submitted") {
    return "submitted";
  }
  if (status === "open") {
    return "open";
  }
  return "missing";
}

export default async function MonthsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const session = await guardTrainerMonthsPage();
  const params = await searchParams;
  const month = parseMonthParam(params.month);

  const supabase = await createServerSupabaseClient();

  if (!month) {
    const classified = await classifyTrainerMonths(session.userId);
    const { data: reports } = await supabase
      .from("monthly_reports")
      .select("month, status, kind")
      .eq("trainer_id", session.userId);

    const reportByMonth = new Map(
      (reports ?? []).map((r) => [r.month, r] as const),
    );

    const backlogBanner = classified.find((entry) => {
      if (entry.timing !== "backlog") {
        return false;
      }
      const report = reportByMonth.get(entry.month);
      return reportStage(report?.status) !== "submitted";
    });

    return (
      <div className="space-y-6">
        <h1 className="text-display-xs font-semibold text-primary">Miesiące</h1>
        {backlogBanner && (
          <p
            className="rounded-full bg-warning-50 px-4 py-4 text-sm text-warning-700"
            role="status"
          >
            {formatPolishMonthTitle(backlogBanner.month)} jest zaległy. Złóż raport zerowy albo
            raport z warsztatami.
          </p>
        )}
        {classified.length === 0 ? (
          <p>{EMPTY_OBLIGATION_MONTHS}</p>
        ) : (
          <TrainerMonthsObligations
            classified={classified}
            reportByMonth={reportByMonth}
          />
        )}
      </div>
    );
  }

  let data;
  try {
    data = await loadMonthReportPage(session.userId, month);
  } catch {
    notFound();
  }

  const [{ data: facilities }, { data: fundingSources }] = await Promise.all([
    supabase
      .from("facilities")
      .select("id, name, kind, city, postal_code, voivodeship_code, archived_at")
      .eq("owner_trainer_id", session.userId)
      .is("archived_at", null)
      .order("name", { ascending: true }),
    listFundingSources(supabase),
  ]);

  return (
    <div className="space-y-4">
      <PanelBreadcrumb
        items={[
          { label: "Miesiące", href: "/months" },
          { label: formatPolishMonthTitle(month) },
        ]}
      />
      <h1 className="text-display-xs font-semibold text-primary">
        {data.submittedMessage ? "Raport" : formatPolishMonthTitle(month)}
      </h1>
      <MonthReportEditor
        data={data}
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