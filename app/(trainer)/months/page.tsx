import Link from "next/link";
import { notFound } from "next/navigation";

import { MonthReportEditor } from "@/features/report/components/month-report-editor";
import { loadMonthReportPage } from "@/features/report/server/load-month-report-page";
import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";
import { fetchTrainerFirstReportingMonth } from "@/features/report/repositories/monthly-reports-repository";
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

async function listReportingMonths(trainerId: string): Promise<string[]> {
  const supabase = await createServerSupabaseClient();
  const { data: trainer } = await fetchTrainerFirstReportingMonth(supabase, trainerId);

  const start = trainer?.first_reporting_month
    ? new Date(trainer.first_reporting_month)
    : new Date();
  const end = new Date();
  end.setUTCDate(1);

  const months: string[] = [];
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  while (cursor <= end) {
    const iso = cursor.toISOString().slice(0, 10);
    months.push(iso);
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return months.reverse();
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
    const months = await listReportingMonths(session.userId);
    const { data: reports } = await supabase
      .from("monthly_reports")
      .select("month, status")
      .eq("trainer_id", session.userId);

    const statusByMonth = new Map(
      (reports ?? []).map((r) => [r.month, r.status] as const),
    );

    return (
      <div className="space-y-4">
        <h1 className="text-display-xs font-semibold text-primary">Miesiące</h1>
        <ul className="divide-y divide-secondary rounded-lg border border-secondary">
          {months.map((m) => (
            <li key={m} className="flex items-center justify-between px-4 py-3">
              <Link href={`/months?month=${m.slice(0, 7)}`} className="underline">
                {monthLabel(m)}
              </Link>
              <span aria-label="Miejsce na chip terminu" className="min-w-16 text-sm text-secondary">
                {statusByMonth.get(m) === "submitted" ? "Złożony" : ""}
              </span>
            </li>
          ))}
        </ul>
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