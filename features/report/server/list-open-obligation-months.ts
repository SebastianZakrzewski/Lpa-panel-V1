import { listOpenMonthsForPicker } from "@/features/report/domain/moje-warsztaty-months";
import { classifyTrainerMonths } from "@/features/report/server/classify-trainer-months";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/** Newest-first ISO month starts open for workshop insert (W2). */
export async function listOpenObligationMonthIsosForTrainer(
  trainerId: string,
): Promise<string[]> {
  const supabase = await createServerSupabaseClient();
  const classified = await classifyTrainerMonths(trainerId);
  const obligationMonths = classified.map((entry) => entry.month);

  const { data: reportRows } = await supabase
    .from("monthly_reports")
    .select("month, status")
    .eq("trainer_id", trainerId);

  const reportByMonth = new Map(
    (reportRows ?? []).map((row) => [row.month, { status: row.status }]),
  );

  return listOpenMonthsForPicker(obligationMonths, reportByMonth, new Date());
}