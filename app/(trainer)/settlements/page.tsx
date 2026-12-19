import { SettlementsHub } from "@/features/settlements/components/settlements-hub";
import {
  buildSettlementLedger,
  filterSettlementLinesByBillingModel,
  parseSettlementBillingModelFilter,
} from "@/features/settlements/domain/settlement-ledger";
import { listTrainerSettlementLines } from "@/features/settlements/repositories/settlement-ledger-repository";
import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function SettlementsPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string }>;
}) {
  const session = await guardTrainerMonthsPage();
  const supabase = await createServerSupabaseClient();
  const { lines, error } = await listTrainerSettlementLines(supabase, session.userId);
  const modelFilter = parseSettlementBillingModelFilter((await searchParams).model);
  const displayLines = filterSettlementLinesByBillingModel(lines, modelFilter);

  return (
    <SettlementsHub ledger={buildSettlementLedger(lines, displayLines)} readError={error} />
  );
}