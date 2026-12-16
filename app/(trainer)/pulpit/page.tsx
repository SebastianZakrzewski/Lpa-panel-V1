import { PulpitPanel } from "@/features/report/components/pulpit-panel";
import { loadPulpitPage } from "@/features/report/server/load-pulpit";
import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";

export default async function PulpitPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const session = await guardTrainerMonthsPage();
  const params = await searchParams;
  const data = await loadPulpitPage(session.userId, params);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <PulpitPanel data={data} />
    </div>
  );
}