import { createClient } from "@supabase/supabase-js";
import type { Page } from "@playwright/test";

import type { Database } from "@/lib/supabase/database.types";
import { resolveSupabaseAnonKey, resolveSupabaseUrl } from "@/lib/guard/resolve-supabase-url";
import {
  callChooseZeroMonthlyReport,
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import { callSubmitMonthlyReport } from "@/features/report/repositories/workshops-repository";

import {
  createFacilityFixture,
  createServiceRoleAdmin,
  E2E_FIRST_REPORTING_MONTH,
  setTrainerFirstReportingMonth,
  TRAINER_PASSWORD,
  type TrainerFixture,
} from "../../tests/support/fixtures";

export const E07_SCREENSHOT_ADMIN_EMAIL = "e07-screenshots-admin@example.com";
export const E07_SCREENSHOT_TRAINER_EMAIL = "e07-screenshots-trainer@example.com";

const SEEDED_TRAINER_EMAIL = "trener-a@example.com";
const SEEDED_FACILITY_ID = "f0000001-0001-4001-8001-000000000001";

async function waitForTrainerRow(admin: ReturnType<typeof createServiceRoleAdmin>, userId: string) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const { data } = await admin.schema("lpa").from("trainers").select("id").eq("id", userId).maybeSingle();
    if (data) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Trainer row missing for screenshot user ${userId}`);
}

async function findAuthUserByEmail(email: string) {
  const admin = createServiceRoleAdmin();
  for (let page = 1; page <= 5; page += 1) {
    const { data } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    const found = data.users.find((user) => user.email === email);
    if (found) {
      return found;
    }
    if (data.users.length < 200) {
      break;
    }
  }
  return null;
}

async function resolveAuthUserIdByEmail(email: string, password: string): Promise<string> {
  const listed = await findAuthUserByEmail(email);
  if (listed) {
    return listed.id;
  }
  const url = resolveSupabaseUrl();
  const anon = resolveSupabaseAnonKey();
  if (!url || !anon) {
    throw new Error("Local Supabase required to resolve auth users");
  }
  const probe = createClient(url, anon);
  const { data, error } = await probe.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    throw new Error(`Cannot resolve auth user ${email}: ${error?.message ?? "no user"}`);
  }
  await probe.auth.signOut();
  return data.user.id;
}

export async function ensureScreenshotAdmin(): Promise<void> {
  const admin = createServiceRoleAdmin();
  let userId: string;
  const existing = await findAuthUserByEmail(E07_SCREENSHOT_ADMIN_EMAIL);
  if (existing) {
    userId = existing.id;
  } else {
    const { data: created, error } = await admin.auth.admin.createUser({
      email: E07_SCREENSHOT_ADMIN_EMAIL,
      password: TRAINER_PASSWORD,
      email_confirm: true,
    });
    if (error || !created.user) {
      userId = await resolveAuthUserIdByEmail(E07_SCREENSHOT_ADMIN_EMAIL, TRAINER_PASSWORD);
    } else {
      userId = created.user.id;
    }
  }
  await admin.schema("lpa").from("user_roles").upsert({ user_id: userId, role: "admin" });
}

function signInTrainerClient(email: string): TrainerFixture {
  const url = resolveSupabaseUrl();
  const anon = resolveSupabaseAnonKey();
  if (!url || !anon) {
    throw new Error("Local Supabase required for screenshot trainer login");
  }
  return {
    userId: "",
    email,
    client: createClient<Database>(url, anon, { db: { schema: "lpa" } }),
  };
}

async function ensureScreenshotTrainerFixture(): Promise<TrainerFixture> {
  const admin = createServiceRoleAdmin();
  const prior = await findAuthUserByEmail(E07_SCREENSHOT_TRAINER_EMAIL);
  if (prior) {
    const shell = signInTrainerClient(E07_SCREENSHOT_TRAINER_EMAIL);
    const { error: signInError } = await shell.client.auth.signInWithPassword({
      email: E07_SCREENSHOT_TRAINER_EMAIL,
      password: TRAINER_PASSWORD,
    });
    if (signInError) {
      throw new Error(signInError.message);
    }
    return { ...shell, userId: prior.id };
  }

  const { data: created, error } = await admin.auth.admin.createUser({
    email: E07_SCREENSHOT_TRAINER_EMAIL,
    password: TRAINER_PASSWORD,
    email_confirm: true,
    user_metadata: { app: "lpa", signup_source: "lpa_panel" },
  });
  if (error || !created.user) {
    throw new Error(`Failed to create screenshot trainer: ${error?.message ?? "no user"}`);
  }
  await waitForTrainerRow(admin, created.user.id);
  setTrainerFirstReportingMonth(created.user.id, E2E_FIRST_REPORTING_MONTH);

  const shell = signInTrainerClient(E07_SCREENSHOT_TRAINER_EMAIL);
  const { error: signInError } = await shell.client.auth.signInWithPassword({
    email: E07_SCREENSHOT_TRAINER_EMAIL,
    password: TRAINER_PASSWORD,
  });
  if (signInError) {
    throw new Error(signInError.message);
  }
  return { ...shell, userId: created.user.id };
}

export async function ensureScreenshotTrainerWithReports(): Promise<{
  draftMonth: string;
  submittedMonth: string;
}> {
  const draftMonth = "2026-07";
  const submittedMonth = "2026-08";
  const trainer = await ensureScreenshotTrainerFixture();

  const { count } = await trainer.client
    .from("facilities")
    .select("id", { count: "exact", head: true })
    .eq("owner_trainer_id", trainer.userId);
  if (!count) {
    await createFacilityFixture(trainer, { name: "Placówka przykładowa E07" });
  }

  const draftIso = `${draftMonth}-01`;
  const { data: existingDraft } = await trainer.client
    .from("monthly_reports")
    .select("id, status")
    .eq("trainer_id", trainer.userId)
    .eq("month", draftIso)
    .maybeSingle();

  if (!existingDraft) {
    const { error: openError } = await insertOpenWorkshopsReport(
      trainer.client,
      trainer.userId,
      draftIso,
    );
    if (openError) {
      throw new Error(`Failed to seed draft report: ${openError.message}`);
    }
  }

  const submittedIso = `${submittedMonth}-01`;
  const { data: existingSubmitted } = await trainer.client
    .from("monthly_reports")
    .select("id, status")
    .eq("trainer_id", trainer.userId)
    .eq("month", submittedIso)
    .maybeSingle();

  if (existingSubmitted?.status !== "submitted") {
    const chosen = await callChooseZeroMonthlyReport(trainer.client, submittedIso);
    if (chosen.error) {
      throw new Error(`Failed to seed zero report: ${chosen.error.message}`);
    }
    const row = Array.isArray(chosen.data) ? chosen.data[0] : chosen.data;
    if (!row?.id) {
      throw new Error("Failed to seed zero report: no row");
    }
    const submit = await callSubmitMonthlyReport(trainer.client, row.id, row.version);
    if (submit.error) {
      throw new Error(`Failed to submit zero report: ${submit.error.message}`);
    }
  }

  return { draftMonth, submittedMonth };
}

export async function loginWithPassword(
  page: Page,
  email: string,
  password: string = TRAINER_PASSWORD,
): Promise<void> {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Zaloguj" }).click();
}

export const e07ScreenshotTargets = {
  seededTrainerEmail: SEEDED_TRAINER_EMAIL,
  seededFacilityId: SEEDED_FACILITY_ID,
  adminEmail: E07_SCREENSHOT_ADMIN_EMAIL,
  trainerEmail: E07_SCREENSHOT_TRAINER_EMAIL,
};