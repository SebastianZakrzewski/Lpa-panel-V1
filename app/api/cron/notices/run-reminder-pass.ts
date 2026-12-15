import type { SupabaseClient } from "@supabase/supabase-js";

import {
  buildTrainerSendPlan,
  previousObligationMonthStart,
  resendIdempotencyKey,
  warsawMorningSendGateOpen,
} from "@/features/notices/domain/reminder-send-rules";
import {
  isTechnicalEmail,
  parseTechnicalEmails,
} from "@/features/notices/domain/technical-emails";
import { formatMonthStart, warsawCalendarDate } from "@/lib/dates/warsaw";
import type { MailSender } from "@/lib/mail/mail-sender";
import { renderReminderHtml, reminderSubject } from "@/lib/mail/render-reminder-mail";
import { REMINDER_CRON_JOB_NAME, type WatcherPing } from "@/lib/n8n/watcher-ping";
import type { Database } from "@/lib/supabase/database.types";

import { sweepOrphanWorkshopFiles } from "./orphan-storage-sweep";
import {
  claimNotificationSend,
  listPendingSendKeys,
  markNotificationSent,
} from "./repositories/notification-sends-repository";
import {
  listMonthlyReportsForTrainer,
  listTrainerRoleUserIds,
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
  technicalEmails: Set<string>;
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
    const pendingKeys = await listPendingSendKeys(client);
    const trainerIds = await listTrainerRoleUserIds(client);
    const currentMonthIso = formatMonthStart(warsawCalendarDate(deps.now));

    for (const trainerId of trainerIds) {
      const reporting = await readTrainerReportingWindow(client, trainerId);
      if (!reporting?.firstReportingMonth) {
        continue;
      }

      const { data: authUser, error: authError } =
        await client.auth.admin.getUserById(trainerId);
      if (authError || !authUser.user?.email_confirmed_at) {
        continue;
      }
      const email = authUser.user.email;
      if (!email || isTechnicalEmail(email, deps.technicalEmails)) {
        continue;
      }

      const reports = await listMonthlyReportsForTrainer(client, trainerId);
      const plan = buildTrainerSendPlan(
        trainerId,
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
        const row = await claimNotificationSend(
          client,
          target.trainerId,
          target.kind,
          target.periodMonth,
        );
        if (row.sentAt) {
          continue;
        }

        mailAttempted += 1;
        const { html, text } = renderReminderHtml({
          kind: target.kind,
          periodMonth: target.periodMonth,
          currentMonthIso,
          deadlineDay: config.reportingDeadlineDay,
          siteUrl: deps.siteUrl,
          fromAddress: deps.emailFrom,
        });
        const subject = reminderSubject(
          target.kind,
          target.periodMonth,
          currentMonthIso,
          config.reportingDeadlineDay,
        );
        try {
          const result = await deps.mailSender.send({
            to: email,
            subject,
            html,
            text,
            idempotencyKey: resendIdempotencyKey(
              target.trainerId,
              target.kind,
              target.periodMonth,
            ),
          });
          if (result.ok) {
            await markNotificationSent(client, row.id);
            mailAccepted += 1;
          }
        } catch (error) {
          const kind = error instanceof Error ? error.name : "Error";
          console.log(JSON.stringify({ job: REMINDER_CRON_JOB_NAME, mailSendFailed: kind }));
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