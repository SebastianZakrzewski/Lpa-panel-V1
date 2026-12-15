import Link from "next/link";
import { notFound } from "next/navigation";

import { KindChip, StageChip, TimingChip } from "@/features/report/components/report-chips";
import { MonthReportEditor } from "@/features/report/components/month-report-editor";
import { EMPTY_OBLIGATION_MONTHS } from "@/features/report/domain/report-messages";
import { loadMonthReportPage } from "@/features/report/server/load-month-report-page";
import { classifyTrainerMonths } from "@/features/report/server/classify-trainer-months";
import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function parseMonthParam(raw: string | undefined): string | null {
  if (!raw || !/^\d{4}-\d{2}$/.test(raw)) {
    return null;
  }
  return `${raw}-01`;
}

function monthLabel(iso: string): string {
  const [y, m] = iso.split("-");
  return `${m}.${y}`;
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

    return (
      <div className="space-y-4">
        <h1 className="text-display-xs font-semibold text-primary">Miesiące</h1>
        {classified.length === 0 ? (
          <p>{EMPTY_OBLIGATION_MONTHS}</p>
        ) : (
          <ul className="divide-y divide-secondary rounded-lg border border-secondary">
            {classified.map(({ month: m, timing }) => {
              const report = reportByMonth.get(m);
              const stage = reportStage(report?.status);
              return (
                <li key={m} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <Link href={`/months?month=${m.slice(0, 7)}`} className="underline">
                    {monthLabel(m)}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2">
                    <StageChip status={stage} />
                    {stage !== "missing" && report?.kind === "zero" && (
                      <KindChip kind="zero" />
                    )}
                    {stage !== "missing" && report?.kind === "workshops" && (
                      <KindChip kind="workshops" />
                    )}
                    <span aria-label="Miejsce na chip terminu">
                      <TimingChip timing={timing} />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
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

  const { data: facilities } = await supabase
    .from("facilities")
    .select("id, name")
    .eq("owner_trainer_id", session.userId)
    .is("archived_at", null)
    .order("name", { ascending: true });

  return (
    <div className="space-y-4">
      <Link href="/months" className="text-sm underline">
        Wróć do listy miesięcy
      </Link>
      <h1 className="text-display-xs font-semibold text-primary">
        Raport — {monthLabel(month)}
      </h1>
      <MonthReportEditor
        data={data}
        facilities={(facilities ?? []).map((f) => ({ id: f.id, name: f.name }))}
      />
    </div>
  );
}