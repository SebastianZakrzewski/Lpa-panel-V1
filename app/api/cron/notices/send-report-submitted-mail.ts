import type { SupabaseClient } from "@supabase/supabase-js";

import { parseTechnicalEmails } from "@/features/notices/domain/technical-emails";
import { sendClaimedNotification } from "@/lib/mail/notify";
import { isExcludedAutomatedEmail } from "@/lib/mail/recipient-filter";
import { createResendMailSender } from "@/lib/mail/resend-mail-sender";
import {
  renderM7ReportSubmittedMail,
  type M7ReportKind,
} from "@/lib/mail/templates/m7-report-submitted";
import type { MailSender } from "@/lib/mail/mail-sender";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import type { Database } from "@/lib/supabase/database.types";

import { maybeSendBacklog2026CompleteMailAfterSubmit } from "./send-backlog-2026-complete-mail";

type LpaClient = SupabaseClient<Database, "lpa">;

export type ReportSubmittedMailReport = {
  id: string;
  trainerId: string;
  kind: string;
  month: string;
  version: number;
  submittedAt: string;
};

export type SendReportSubmittedMailDeps = {
  client: LpaClient;
  mailSender: MailSender;
  siteUrl: string;
  technicalEmails: ReadonlySet<string>;
};

function resolveMailSenderFromEnv(): MailSender | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return null;
  }
  const from = process.env.EMAIL_FROM ?? "";
  const requireFrom = process.env.VERCEL_ENV === "production";
  return createResendMailSender(apiKey, from, {
    requireFrom,
    replyTo: process.env.EMAIL_REPLY_TO,
  });
}

function mailConfigReady(): boolean {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return false;
  }
  if (!process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
    return false;
  }
  if (!process.env.RESEND_API_KEY) {
    return false;
  }
  return true;
}

export function buildReportSubmittedDedupeKey(reportId: string, version: number): string {
  return `report_submitted:${reportId}:${version}`;
}

async function countWorkshopsForMonth(
  client: LpaClient,
  trainerId: string,
  reportMonth: string,
): Promise<number> {
  const { count, error } = await client
    .from("workshops")
    .select("id", { count: "exact", head: true })
    .eq("trainer_id", trainerId)
    .eq("report_month", reportMonth);

  if (error) {
    throw error;
  }
  return count ?? 0;
}

function normalizeReportKind(kind: string): M7ReportKind {
  return kind === "zero" ? "zero" : "workshops";
}

export async function sendReportSubmittedMailWithDeps(
  report: ReportSubmittedMailReport,
  deps: SendReportSubmittedMailDeps,
): Promise<void> {
  const { data: trainer, error: trainerError } = await deps.client
    .from("trainers")
    .select("first_name, email")
    .eq("id", report.trainerId)
    .maybeSingle();

  if (trainerError) {
    throw trainerError;
  }
  if (!trainer) {
    return;
  }

  const email = trainer.email?.trim() ?? "";
  if (isExcludedAutomatedEmail(email, deps.technicalEmails)) {
    return;
  }

  const reportKind = normalizeReportKind(report.kind);
  const workshopCount =
    reportKind === "workshops"
      ? await countWorkshopsForMonth(deps.client, report.trainerId, report.month)
      : 0;

  const submittedAt = new Date(report.submittedAt);
  const { subject, html, text } = renderM7ReportSubmittedMail({
    periodMonth: report.month,
    siteUrl: deps.siteUrl,
    firstName: trainer.first_name,
    reportKind,
    workshopCount,
    submittedAt,
  });

  const dedupeKey = buildReportSubmittedDedupeKey(report.id, report.version);

  await sendClaimedNotification({
    client: deps.client,
    dedupeKey,
    kind: "report_submitted",
    trainerId: report.trainerId,
    recipientUserId: report.trainerId,
    periodMonth: report.month,
    subjectKey: report.id,
    to: email,
    subject,
    html,
    text,
    mailSender: deps.mailSender,
  });

  await maybeSendBacklog2026CompleteMailAfterSubmit(
    report.trainerId,
    { submittedMonth: report.month, reportVersion: report.version },
    deps,
  );
}

/** Best-effort M7 confirmation after monthly report submit (service role). */
export async function sendReportSubmittedMail(report: ReportSubmittedMailReport): Promise<void> {
  if (!mailConfigReady()) {
    return;
  }

  let client: LpaClient;
  let mailSender: MailSender;
  try {
    client = createServiceSupabaseClient();
    mailSender = resolveMailSenderFromEnv()!;
  } catch (error) {
    const kind = error instanceof Error ? error.name : "Error";
    console.log(JSON.stringify({ reportSubmittedMailConfigSkipped: kind }));
    return;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!.trim();
  const technicalEmails = parseTechnicalEmails(process.env.LPA_TECHNICAL_EMAILS);

  try {
    await sendReportSubmittedMailWithDeps(report, {
      client,
      mailSender,
      siteUrl,
      technicalEmails,
    });
  } catch (error) {
    const kind = error instanceof Error ? error.name : "Error";
    console.log(
      JSON.stringify({
        reportSubmittedMailFailed: kind,
        reportId: report.id,
        version: report.version,
      }),
    );
  }
}