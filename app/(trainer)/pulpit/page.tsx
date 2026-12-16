import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";

export default async function PulpitPage() {
  await guardTrainerMonthsPage();

  return (
    <div className="space-y-2">
      <h1 className="text-display-xs font-semibold text-primary">Pulpit</h1>
      <p className="text-secondary">Podsumowanie roku pojawi się w kolejnej historii.</p>
    </div>
  );
}