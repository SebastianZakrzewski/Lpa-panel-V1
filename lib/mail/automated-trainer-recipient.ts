import type { SupabaseClient } from "@supabase/supabase-js";

import {
  listReminderTrainerCandidates,
  loadConfirmedTrainerEmails,
} from "@/app/api/cron/notices/repositories/cron-trainer-reporting-repository";
import { isExcludedAutomatedEmail } from "@/lib/mail/recipient-filter";
import type { Database } from "@/lib/supabase/database.types";

type LpaClient = SupabaseClient<Database, "lpa">;

/** M4–M6 cron recipient filter for a single trainer inbox. */
export async function resolveAutomatedTrainerMailRecipient(
  client: LpaClient,
  trainerId: string,
  technicalEmails: ReadonlySet<string>,
): Promise<{ email: string; firstName: string | null } | null> {
  const candidates = await listReminderTrainerCandidates(client);
  const candidate = candidates.find((row) => row.trainerId === trainerId);
  if (!candidate) {
    return null;
  }

  const confirmed = await loadConfirmedTrainerEmails(client, [trainerId]);
  const email = confirmed.get(trainerId);
  if (!email || isExcludedAutomatedEmail(email, technicalEmails)) {
    return null;
  }

  return { email, firstName: candidate.firstName };
}