import { redirect } from "next/navigation";

import { requireSessionUser } from "@/features/account/server/load-session-roles";
import { SettlementsHub } from "@/features/settlements/components/settlements-hub";
import { buildSettlementLedger } from "@/features/settlements/domain/settlement-ledger";
import { listTrainerSettlementLines } from "@/features/settlements/repositories/settlement-ledger-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function SettlementsPage() {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    redirect("/login");
  }

  const supabase = await createServerSupabaseClient();
  const { lines, error } = await listTrainerSettlementLines(supabase, auth.session.userId);

  return <SettlementsHub ledger={buildSettlementLedger(lines)} readError={error} />;
}