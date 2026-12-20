import type { SupabaseClient } from "@supabase/supabase-js";

import {
  buildDedupeKey,
  buildTrainerSendPlan,
  previousObligationMonthStart,
  warsawMorningSendGateOpen,
} from "@/features/notices/domain/reminder-send-rules";
import { parseTechnicalEmails } from "@/features/notices/domain/technical-emails";
import { formatMonthStart, warsawCalendarDate } from "@/lib/dates/warsaw";
import { isExcludedAutomatedEmail } from "@/lib/mail/recipient-filter";
import type { MailSender } from "@/lib/mail/mail-sender";
import { sendClaimedNotification } from "@/lib/mail/notify";
import { renderM4M6ReminderMail } from "@/lib/mail/templates/m4-m6-reminders";
import { REMINDER_CRON_JOB_NAME, type WatcherPing } from "@/lib/n8n/watcher-ping";
import type { Database } from "@/lib/supabase/database.types";

import { sweepOrphanWorkshopFiles } from "./orphan-storage-sweep";
import {
  isReportMonthSubmitted,
  listPendingDedupeKeys,
} from "./repositories/notification-sends-repository";
import {
  loadConfirmedTrainerEmails,
  listMonthlyReportsForTrainer,
  listReminderTrainerCandidates,
  readAppConfig,
  readTrainerReportingWindow,
} from "./repositories/cron-trainer-reporting-repository";

export type ReminderPassSummary = {
  month: string;
  orphanDeleted: number;
  orphanScanned: number;
  mailAttempted: number;
  mailAccepted: number;
};

export function formatCronPassLog(summary: ReminderPassSummary): string {
  return JSON.stringify({
    job: REMINDER_CRON_JOB_NAME,
    month: summary.month,
    orphanDeleted: summary.orphanDeleted,
    orphanScanned: summary.orphanScanned,
    mailAttempted: summary.mailAttempted,
    mailAccepted: summary.mailAccepted,
  });
}

export type ReminderPassDeps = {
  now: Date;
  mailSender: MailSender;
  watcher: WatcherPing;
  siteUrl: string;
  technicalEmails: ReadonlySet<string>;
  /** Owner-supplied EMAIL_FROM for mail footer; optional in local/CI. */
  emailFrom?: string;
};

export async function runReminderPass(
  client: SupabaseClient<Database, "lpa">,
  deps: ReminderPassDeps,
): Promise<ReminderPassSummary> {
  const month = previousObligationMonthStart(deps.now);
  let orphanDeleted = 0;
  let orphanScanned = 0;
  try {
    const sweep = await sweepOrphanWorkshopFiles(client, deps.now);
    orphanDeleted = sweep.deleted;
    orphanScanned = sweep.scanned;
  } catch (error) {
    const kind = error instanceof Error ? error.name : "Error";
    console.log(JSON.stringify({ job: REMINDER_CRON_JOB_NAME, orphanSweepFailed: kind }));
  }

  let mailAttempted = 0;
  let mailAccepted = 0;

  if (warsawMorningSendGateOpen(deps.now)) {
    const config = await readAppConfig(client);
    const pendingKeys = await listPendingDedupeKeys(client);
    const candidates = await listReminderTrainerCandidates(client);
    const confirmedEmails = await loadConfirmedTrainerEmails(
      client,
      candidates.map((row) => row.trainerId),
    );
    const currentMonthIso = formatMonthStart(warsawCalendarDate(deps.now));

    for (const candidate of candidates) {
      const email = confirmedEmails.get(candidate.trainerId);
      if (!email || isExcludedAutomatedEmail(email, deps.technicalEmails)) {
        continue;
      }

      const reporting = await readTrainerReportingWindow(client, candidate.trainerId);
      if (!reporting?.firstReportingMonth) {
        continue;
      }

      const reports = await listMonthlyReportsForTrainer(client, candidate.trainerId);
      const plan = buildTrainerSendPlan(
        candidate.trainerId,
        {
          firstReportingMonth: reporting.firstReportingMonth,
          finalReportingMonth: reporting.finalReportingMonth,
          reportingStartMonth: config.reportingStartMonth,
          deadlineDay: config.reportingDeadlineDay,
          now: deps.now,
          reports,
        },
        pendingKeys,
      );

      for (const target of plan) {
        const submitted = await isReportMonthSubmitted(
          client,
          target.trainerId,
          target.periodMonth,
        );
        if (submitted) {
          continue;
        }

        const dedupeKey = buildDedupeKey(target.kind, target.trainerId, target.periodMonth);
        const { subject, html, text } = renderM4M6ReminderMail({
          kind: target.kind,
          periodMonth: target.periodMonth,
          currentMonthIso,
          deadlineDay: config.reportingDeadlineDay,
          siteUrl: deps.siteUrl,
          firstName: reporting.firstName ?? candidate.firstName,
        });

        mailAttempted += 1;
        const outcome = await sendClaimedNotification({
          client,
          dedupeKey,
          kind: target.kind,
          trainerId: target.trainerId,
          recipientUserId: target.trainerId,
          periodMonth: target.periodMonth,
          subjectKey: target.kind,
          to: email,
          subject,
          html,
          text,
          mailSender: deps.mailSender,
        });
        if (outcome === "sent") {
          mailAccepted += 1;
        }
      }
    }
  }

  const summary: ReminderPassSummary = {
    month,
    orphanDeleted,
    orphanScanned,
    mailAttempted,
    mailAccepted,
  };

  console.log(formatCronPassLog(summary));

  try {
    await deps.watcher.ping(REMINDER_CRON_JOB_NAME);
  } catch {
    // AD-70: failed ping leaves send rows unchanged
  }

  return summary;
}

export function resolveTechnicalEmailsFromEnv(): Set<string> {
  return parseTechnicalEmails(process.env.LPA_TECHNICAL_EMAILS);
}