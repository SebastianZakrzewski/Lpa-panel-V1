import { redirect } from "next/navigation";

import { MojeWarsztatyHub } from "@/features/report/components/moje-warsztaty-hub";
import {
  legacyMonthsPathSearchToReports,
} from "@/features/report/domain/moje-warsztaty-routing";
import { loadMojeWarsztatyHub } from "@/features/report/server/load-moje-warsztaty-hub";
import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";

function searchStringFromParams(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      query.set(key, value);
    }
  }
  const encoded = query.toString();
  return encoded ? `?${encoded}` : "";
}

export default async function MonthsPage({
  searchParams,
}: {
  searchParams: Promise<{
    month?: string;
    tab?: string;
    year?: string;
    facility?: string;
    newWorkshop?: string;
    workshop?: string;
    calMonth?: string;
  }>;
}) {
  const params = await searchParams;
  const reportsTarget = legacyMonthsPathSearchToReports(
    searchStringFromParams(params),
  );
  if (reportsTarget) {
    redirect(reportsTarget);
  }

  const session = await guardTrainerMonthsPage();
  const hub = await loadMojeWarsztatyHub(session.userId, params);
  const reportByMonth = new Map(
    hub.reportRows.map((row) => [row.month, { status: row.status, kind: row.kind }] as const),
  );

  return (
    <div className="mx-auto w-full max-w-6xl">
      <MojeWarsztatyHub data={hub} reportByMonth={reportByMonth} />
    </div>
  );
}