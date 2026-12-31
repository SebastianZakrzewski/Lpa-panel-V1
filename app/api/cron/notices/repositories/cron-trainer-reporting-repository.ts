import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type LpaClient = SupabaseClient<Database, "lpa">;

export type TrainerReportingRow = {
  trainerId: string;
  firstReportingMonth: string | null;
  finalReportingMonth: string | null;
  firstName: string | null;
  lastName: string | null;
};

export type ConfirmedTrainerInbox = {
  trainerId: string;
  email: string;
  firstName: string | null;
  firstReportingMonth: string | null;
  finalReportingMonth: string | null;
};

export async function listTrainerRoleUserIds(client: LpaClient): Promise<string[]> {
  const { data, error } = await client.from("user_roles").select("user_id").eq("role", "trainer");
  if (error) {
    throw error;
  }
  return [...new Set((data ?? []).map((row) => row.user_id))];
}

async function listAdminRoleUserIds(client: LpaClient): Promise<Set<string>> {
  const { data, error } = await client.from("user_roles").select("user_id").eq("role", "admin");
  if (error) {
    throw error;
  }
  return new Set((data ?? []).map((row) => row.user_id));
}

export async function readTrainerReportingWindow(
  client: LpaClient,
  trainerId: string,
): Promise<TrainerReportingRow | null> {
  const { data, error } = await client
    .from("trainers")
    .select("id, first_reporting_month, final_reporting_month, first_name, last_name, activation_status")
    .eq("id", trainerId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  if (!data || data.activation_status !== "active") {
    return null;
  }
  return {
    trainerId: data.id,
    firstReportingMonth: data.first_reporting_month,
    finalReportingMonth: data.final_reporting_month,
    firstName: data.first_name,
    lastName: data.last_name,
  };
}

export async function listReminderTrainerCandidates(
  client: LpaClient,
): Promise<Array<{ trainerId: string; firstName: string | null }>> {
  const [trainerIds, adminIds] = await Promise.all([
    listTrainerRoleUserIds(client),
    listAdminRoleUserIds(client),
  ]);
  const eligibleIds = trainerIds.filter((id) => !adminIds.has(id));
  if (eligibleIds.length === 0) {
    return [];
  }

  const { data, error } = await client
    .from("trainers")
    .select("id, first_name")
    .in("id", eligibleIds)
    .eq("activation_status", "active");
  if (error) {
    throw error;
  }
  return (data ?? []).map((row) => ({
    trainerId: row.id,
    firstName: row.first_name,
  }));
}

export async function loadConfirmedTrainerEmails(
  client: LpaClient,
  trainerIds: readonly string[],
): Promise<Map<string, string>> {
  if (trainerIds.length === 0) {
    return new Map();
  }
  const want = new Set(trainerIds);
  const found = new Map<string, string>();
  let page = 1;
  const perPage = 200;

  for (;;) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw error;
    }
    const users = data.users ?? [];
    for (const user of users) {
      if (!want.has(user.id)) {
        continue;
      }
      if (user.email_confirmed_at && user.email) {
        found.set(user.id, user.email);
      }
    }
    if (users.length < perPage) {
      break;
    }
    page += 1;
    if (found.size >= want.size) {
      break;
    }
  }

  return found;
}

export async function listMonthlyReportsForTrainer(
  client: LpaClient,
  trainerId: string,
): Promise<Array<{ month: string; submittedAt: Date | null }>> {
  const { data, error } = await client
    .from("monthly_reports")
    .select("month, submitted_at")
    .eq("trainer_id", trainerId);
  if (error) {
    throw error;
  }
  return (data ?? []).map((row) => ({
    month: row.month,
    submittedAt: row.submitted_at ? new Date(row.submitted_at) : null,
  }));
}

export async function readAppConfig(client: LpaClient): Promise<{
  reportingDeadlineDay: number;
  reportingStartMonth: string;
  launchAt: Date;
}> {
  const { data, error } = await client
    .from("app_config")
    .select("reporting_deadline_day, reporting_start_month, launch_at")
    .eq("id", true)
    .maybeSingle();
  if (error) {
    throw error;
  }
  const launchRaw = data?.launch_at ?? "2020-01-01T00:00:00Z";
  return {
    reportingDeadlineDay: data?.reporting_deadline_day ?? 5,
    reportingStartMonth: data?.reporting_start_month ?? "2026-01-01",
    launchAt: new Date(launchRaw),
  };
}

export type AdminMailRecipient = {
  adminUserId: string;
  email: string;
  trainerIdForClaim: string;
};

export async function listActiveAdminMailRecipients(client: LpaClient): Promise<AdminMailRecipient[]> {
  const adminIds = [...(await listAdminRoleUserIds(client))];
  if (adminIds.length === 0) {
    return [];
  }

  const { data, error } = await client
    .from("trainers")
    .select("id")
    .in("id", adminIds)
    .eq("activation_status", "active");
  if (error) {
    throw error;
  }

  const activeAdminIds = (data ?? []).map((row) => row.id);
  if (activeAdminIds.length === 0) {
    return [];
  }

  const emails = await loadConfirmedTrainerEmails(client, activeAdminIds);
  return activeAdminIds.flatMap((adminUserId) => {
    const email = emails.get(adminUserId);
    if (!email) {
      return [];
    }
    return [{ adminUserId, email, trainerIdForClaim: adminUserId }];
  });
}

export async function countReportRevisionsForReport(
  client: LpaClient,
  reportId: string,
): Promise<number> {
  const { count, error } = await client
    .from("report_revisions")
    .select("revision", { count: "exact", head: true })
    .eq("report_id", reportId);
  if (error) {
    throw error;
  }
  return count ?? 0;
}

export async function listSubmittedTrainerIdsForMonth(
  client: LpaClient,
  periodMonth: string,
): Promise<Set<string>> {
  const { data, error } = await client
    .from("monthly_reports")
    .select("trainer_id")
    .eq("month", periodMonth)
    .eq("status", "submitted");
  if (error) {
    throw error;
  }
  return new Set((data ?? []).map((row) => row.trainer_id));
}