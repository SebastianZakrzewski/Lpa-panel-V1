import { NextResponse } from "next/server";

import { createFakeMailSender } from "@/lib/mail/fake-mail-sender";
import { createResendMailSender } from "@/lib/mail/resend-mail-sender";
import { createFakeWatcherPing } from "@/lib/n8n/fake-watcher-ping";
import { createHttpWatcherPing } from "@/lib/n8n/watcher-ping";
import { createServiceSupabaseClient } from "@/lib/supabase/service";

import {
  isReminderCronEnabled,
  readBearerToken,
  verifyCronSecret,
} from "./cron-auth";
import { resolveTechnicalEmailsFromEnv, runReminderPass } from "./run-reminder-pass";

export const dynamic = "force-dynamic";

function resolveMailSender() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "";
  if (!apiKey) {
    return createFakeMailSender();
  }
  const requireFrom = process.env.VERCEL_ENV === "production";
  return createResendMailSender(apiKey, from, {
    requireFrom,
    replyTo: process.env.EMAIL_REPLY_TO,
  });
}

function resolveWatcher() {
  const url = process.env.N8N_WATCHER_WEBHOOK_URL;
  if (url) {
    return createHttpWatcherPing(url);
  }
  return createFakeWatcherPing();
}

/** E05 hourly production cron. Service client import allowed only here. */
export async function GET(request: Request) {
  if (!isReminderCronEnabled()) {
    return NextResponse.json({ ok: false, reason: "cron disabled" }, { status: 404 });
  }

  const token = readBearerToken(request.headers.get("authorization"));
  if (!verifyCronSecret(token)) {
    return NextResponse.json({ ok: false, reason: "unauthorized" }, { status: 401 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    return NextResponse.json({ ok: false, reason: "missing site url" }, { status: 500 });
  }

  if (process.env.VERCEL_ENV === "production" && !process.env.RESEND_API_KEY) {
    return NextResponse.json({ ok: false, reason: "missing resend api key" }, { status: 500 });
  }

  const client = createServiceSupabaseClient();
  const summary = await runReminderPass(client, {
    now: new Date(),
    mailSender: resolveMailSender(),
    watcher: resolveWatcher(),
    siteUrl,
    technicalEmails: resolveTechnicalEmailsFromEnv(),
    emailFrom: process.env.EMAIL_FROM,
  });

  return NextResponse.json({ ok: true, summary });
}