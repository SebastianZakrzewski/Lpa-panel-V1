import type { SupabaseClient } from "@supabase/supabase-js";

import { parseTechnicalEmails } from "@/features/notices/domain/technical-emails";
import { sendClaimedNotification } from "@/lib/mail/notify";
import type { SendClaimedNotificationResult } from "@/lib/mail/notify";
import type { MailSender } from "@/lib/mail/mail-sender";
import { isExcludedAutomatedEmail } from "@/lib/mail/recipient-filter";
import { createResendMailSender } from "@/lib/mail/resend-mail-sender";
import { renderM3WelcomeMail } from "@/lib/mail/templates/m3-welcome";
import { renderM9NewTrainerMail } from "@/lib/mail/templates/m9-new-trainer";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import type { Database } from "@/lib/supabase/database.types";

import {
  listActiveAdminMailRecipients,
  type AdminMailRecipient,
} from "./repositories/cron-trainer-reporting-repository";

type LpaClient = SupabaseClient<Database, "lpa">;

type OnboardingTrainerRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  activation_status: string;
  welcome_email_sent_at: string | null;
};

export type SendOnboardingEmailsOnceDeps = {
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

async function fetchUserRoleSet(client: LpaClient, userId: string): Promise<Set<string>> {
  const { data, error } = await client.from("user_roles").select("role").eq("user_id", userId);
  if (error) {
    throw error;
  }
  return new Set((data ?? []).map((row) => row.role));
}

async function loadOnboardingTrainer(
  client: LpaClient,
  userId: string,
): Promise<OnboardingTrainerRow | null> {
  const { data, error } = await client
    .from("trainers")
    .select("id, first_name, last_name, email, activation_status, welcome_email_sent_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data;
}

export function isOnboardingClaimOutcomeOk(
  outcome: SendClaimedNotificationResult,
): boolean {
  return outcome === "sent" || outcome === "skipped";
}

async function stampWelcomeEmailSentAt(client: LpaClient, trainerId: string): Promise<void> {
  const { error } = await client
    .from("trainers")
    .update({ welcome_email_sent_at: new Date().toISOString() })
    .eq("id", trainerId)
    .is("welcome_email_sent_at", null);

  if (error) {
    throw error;
  }
}

function selectIntendedAdminRecipients(
  admins: AdminMailRecipient[],
  trainerId: string,
  technicalEmails: ReadonlySet<string>,
): AdminMailRecipient[] {
  return admins.filter((admin) => {
    if (admin.adminUserId === trainerId) {
      return false;
    }
    return !isExcludedAutomatedEmail(admin.email, technicalEmails);
  });
}

export async function sendOnboardingEmailsOnceWithDeps(
  userId: string,
  deps: SendOnboardingEmailsOnceDeps,
): Promise<void> {
  const roles = await fetchUserRoleSet(deps.client, userId);
  if (!roles.has("trainer") || roles.has("admin")) {
    return;
  }

  const trainer = await loadOnboardingTrainer(deps.client, userId);
  if (!trainer) {
    return;
  }
  if (trainer.welcome_email_sent_at !== null) {
    return;
  }
  if (trainer.activation_status !== "active") {
    return;
  }

  const trainerEmail = trainer.email?.trim() ?? "";
  if (isExcludedAutomatedEmail(trainerEmail, deps.technicalEmails)) {
    return;
  }

  const welcomeMail = renderM3WelcomeMail({
    siteUrl: deps.siteUrl,
    firstName: trainer.first_name,
  });

  const m3Outcome = await sendClaimedNotification({
    client: deps.client,
    dedupeKey: `welcome:${trainer.id}`,
    kind: "welcome",
    trainerId: trainer.id,
    recipientUserId: trainer.id,
    periodMonth: null,
    subjectKey: trainer.id,
    to: trainerEmail,
    subject: welcomeMail.subject,
    html: welcomeMail.html,
    text: welcomeMail.text,
    mailSender: deps.mailSender,
  });

  if (!isOnboardingClaimOutcomeOk(m3Outcome)) {
    return;
  }

  const admins = await listActiveAdminMailRecipients(deps.client);
  const intendedAdmins = selectIntendedAdminRecipients(
    admins,
    trainer.id,
    deps.technicalEmails,
  );

  let allM9Succeeded = true;
  for (const admin of intendedAdmins) {
    try {
      const adminMail = renderM9NewTrainerMail({
        siteUrl: deps.siteUrl,
        firstName: trainer.first_name,
        lastName: trainer.last_name,
        email: trainerEmail,
      });

      const m9Outcome = await sendClaimedNotification({
        client: deps.client,
        dedupeKey: `admin_new_trainer:${admin.adminUserId}:${trainer.id}`,
        kind: "admin_new_trainer",
        trainerId: admin.trainerIdForClaim,
        recipientUserId: admin.adminUserId,
        periodMonth: null,
        subjectKey: trainer.id,
        to: admin.email,
        subject: adminMail.subject,
        html: adminMail.html,
        text: adminMail.text,
        mailSender: deps.mailSender,
      });

      if (!isOnboardingClaimOutcomeOk(m9Outcome)) {
        allM9Succeeded = false;
      }
    } catch (error) {
      allM9Succeeded = false;
      const kind = error instanceof Error ? error.name : "Error";
      console.log(
        JSON.stringify({
          adminNewTrainerMailFailed: kind,
          trainerId: trainer.id,
          adminUserId: admin.adminUserId,
        }),
      );
    }
  }

  if (allM9Succeeded) {
    await stampWelcomeEmailSentAt(deps.client, trainer.id);
  }
}

/** Best-effort M3 welcome + M9 admin fan-out after trainer email confirmation (service role). */
export async function sendOnboardingEmailsOnce(userId: string): Promise<void> {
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
    console.log(JSON.stringify({ onboardingMailConfigSkipped: kind }));
    return;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!.trim();
  const technicalEmails = parseTechnicalEmails(process.env.LPA_TECHNICAL_EMAILS);

  try {
    await sendOnboardingEmailsOnceWithDeps(userId, {
      client,
      mailSender,
      siteUrl,
      technicalEmails,
    });
  } catch (error) {
    const kind = error instanceof Error ? error.name : "Error";
    console.log(JSON.stringify({ onboardingMailFailed: kind, userId }));
  }
}