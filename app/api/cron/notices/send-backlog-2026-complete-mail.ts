import type { SupabaseClient } from "@supabase/supabase-js";

import { BACKLOG_2026_DIGEST_PERIOD_MONTH } from "@/features/notices/domain/backlog-2026-digest-cadence";
import {
  listBacklog2026DigestMissingMonths,
  listBacklog2026DigestObligationMonths,
} from "@/features/notices/domain/backlog-2026-digest-months";
import { resolveAutomatedTrainerMailRecipient } from "@/lib/mail/automated-trainer-recipient";
import type { MailSender } from "@/lib/mail/mail-sender";
import { sendClaimedNotification } from "@/lib/mail/notify";
import { renderM11Backlog2026CompleteMail } from "@/lib/mail/templates/m11-backlog-2026-complete";
import type { Database } from "@/lib/supabase/database.types";

import {
  countReportRevisionsForReport,
  listMonthlyReportsForTrainer,
  readAppConfig,
  readTrainerReportingWindow,
} from "./repositories/cron-trainer-reporting-repository";

type LpaClient = SupabaseClient<Database, "lpa">;

const M11_NOTIFICATION_KIND = "backlog_2026_complete" as const;

export function buildBacklog2026CompleteDedupeKey(trainerId: string): string {
  return `backlog_2026_complete:${trainerId}`;
}

export type Backlog2026CompleteSubmitTrigger = {
  reportId: string;
  submittedMonth: string;
};

/** True when M11 may send after this submit (obligation non-empty, first revision for month). */
export function shouldSendBacklog2026CompleteAfterSubmit(input: {
  obligationMonths: readonly string[];
  missingMonthsAfterSubmit: readonly string[];
  submittedMonth: string;
  reportRevisionCount: number;
}): boolean {
  if (input.obligationMonths.length === 0) {
    return false;
  }
  if (input.missingMonthsAfterSubmit.length > 0) {
    return false;
  }
  if (!input.obligationMonths.includes(input.submittedMonth)) {
    return false;
  }
  if (input.reportRevisionCount !== 1) {
    return false;
  }
  return true;
}

export type SendBacklog2026CompleteMailDeps = {
  client: LpaClient;
  mailSender: MailSender;
  siteUrl: string;
  technicalEmails: ReadonlySet<string>;
};

export async function maybeSendBacklog2026CompleteMailWithDeps(
  trainerId: string,
  trigger: Backlog2026CompleteSubmitTrigger,
  deps: SendBacklog2026CompleteMailDeps,
): Promise<void> {
  const inbox = await resolveAutomatedTrainerMailRecipient(
    deps.client,
    trainerId,
    deps.technicalEmails,
  );
  if (!inbox) {
    return;
  }

  const reporting = await readTrainerReportingWindow(deps.client, trainerId);
  if (!reporting?.firstReportingMonth) {
    return;
  }

  const config = await readAppConfig(deps.client);
  const reports = await listMonthlyReportsForTrainer(deps.client, trainerId);

  const obligation = listBacklog2026DigestObligationMonths({
    firstReportingMonth: reporting.firstReportingMonth,
    finalReportingMonth: reporting.finalReportingMonth,
    reportingStartMonth: config.reportingStartMonth,
  });
  const missing = listBacklog2026DigestMissingMonths({
    firstReportingMonth: reporting.firstReportingMonth,
    finalReportingMonth: reporting.finalReportingMonth,
    reportingStartMonth: config.reportingStartMonth,
    reports,
  });

  const reportRevisionCount = await countReportRevisionsForReport(
    deps.client,
    trigger.reportId,
  );

  if (
    !shouldSendBacklog2026CompleteAfterSubmit({
      obligationMonths: obligation,
      missingMonthsAfterSubmit: missing,
      submittedMonth: trigger.submittedMonth,
      reportRevisionCount,
    })
  ) {
    return;
  }

  const reportingFirstName = reporting.firstName ?? inbox.firstName;
  const { subject, html, text } = renderM11Backlog2026CompleteMail({
    siteUrl: deps.siteUrl,
    firstName: reportingFirstName,
  });

  const dedupeKey = buildBacklog2026CompleteDedupeKey(trainerId);

  await sendClaimedNotification({
    client: deps.client,
    dedupeKey,
    kind: M11_NOTIFICATION_KIND,
    trainerId,
    recipientUserId: trainerId,
    periodMonth: BACKLOG_2026_DIGEST_PERIOD_MONTH,
    subjectKey: M11_NOTIFICATION_KIND,
    to: inbox.email,
    subject,
    html,
    text,
    mailSender: deps.mailSender,
  });
}

/** Best-effort M11 after report submit when 2026 obligation set is complete. */
export async function maybeSendBacklog2026CompleteMailAfterSubmit(
  trainerId: string,
  trigger: Backlog2026CompleteSubmitTrigger,
  deps: SendBacklog2026CompleteMailDeps,
): Promise<void> {
  try {
    await maybeSendBacklog2026CompleteMailWithDeps(trainerId, trigger, deps);
  } catch (error) {
    const errorKind = error instanceof Error ? error.name : "Error";
    console.log(
      JSON.stringify({
        notificationMailFailed: errorKind,
        kind: M11_NOTIFICATION_KIND,
      }),
    );
  }
}