import { guardTrainerMonthsPage } from "@/features/report/server/require-trainer-report-access";
import { SettlementsHub } from "@/features/settlements/components/settlements-hub";
import { buildSettlementLedger } from "@/features/settlements/domain/settlement-ledger";
import { listTrainerSettlementLines } from "@/features/settlements/repositories/settlement-ledger-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function SettlementsPage() {
  const session = await guardTrainerMonthsPage();

  const supabase = await createServerSupabaseClient();
  const { lines, error } = await listTrainerSettlementLines(supabase, session.userId);

  return <SettlementsHub ledger={buildSettlementLedger(lines)} readError={error} />;
}