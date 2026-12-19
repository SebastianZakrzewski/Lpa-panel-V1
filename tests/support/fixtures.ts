/**
 * Shared trainer/facility fixtures for integration and Playwright specs.
 *
 * List/page isolation (AD-44): assertions on text that deterministic seed can
 * repeat must scope to a labelled region (e.g. getByLabel) or a row locator —
 * never page-global getByText. Use setFacilityCreatedAt to control sort order
 * (newest vs oldest older than seed rows).
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
  stripEnvQuotes,
} from "@/lib/guard/resolve-supabase-url";
import {
  assertIso8601Timestamp,
  assertLocalDatabaseUrl,
  assertUuid,
  execPsql,
} from "../../scripts/local-db-guard.mjs";

export const TRAINER_PASSWORD = "haslo1234";

/** Ephemeral admin used only for guarded SQL cleanup (is_admin() bypass on workshop triggers). */
export const CLEANUP_ADMIN_USER_ID = "c0000001-0001-4001-8001-000000000099";

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);

/** Default first_reporting_month for ephemeral trainers (no E04 backlog in lateness specs). */
export const E2E_FIRST_REPORTING_MONTH = "2026-01-01";

function isLoopbackUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    let hostname = parsed.hostname;
    if (hostname.startsWith("[") && hostname.endsWith("]")) {
      hostname = hostname.slice(1, -1);
    }
    return LOOPBACK_HOSTS.has(hostname.toLowerCase());
  } catch {
    return false;
  }
}

export type TrainerFixture = {
  userId: string;
  email: string;
  client: SupabaseClient<Database, "lpa">;
};

export type FacilityFixtureOverrides = {
  name?: string;
  kind?: "school" | "organization";
  city?: string | null;
  postalCode?: string | null;
  phone?: string | null;
  /** When false, skip markFacilitySqlSubmitReady (v2 complete five-field row). */
  markSubmitReady?: boolean;
};

function requireLocalSupabaseConfig() {
  const url = resolveSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anon = resolveSupabaseAnonKey();
  if (!url || !isLoopbackUrl(url) || !serviceKey || !anon) {
    throw new Error("Local Supabase URL, service role, and anon key are required");
  }
  return { url, serviceKey, anon };
}

export function createServiceRoleAdmin() {
  const { url, serviceKey } = requireLocalSupabaseConfig();
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function waitForTrainerRow(admin: SupabaseClient, userId: string) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const { data, error } = await admin
      .schema("lpa")
      .from("trainers")
      .select("id")
      .eq("id", userId)
      .maybeSingle();
    if (error) {
      throw new Error(`Failed to read lpa.trainers: ${error.message}`);
    }
    if (data) {
      return;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(
    `lpa.trainers row missing for user ${userId}. Create auth users with user_metadata.app = "lpa" and signup_source = "lpa_panel".`,
  );
}

export async function createTrainerFixture(): Promise<TrainerFixture> {
  ensureSettlementAgreementRates();
  const { url, serviceKey, anon } = requireLocalSupabaseConfig();
  const email = `trener-${crypto.randomUUID()}@example.com`;
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password: TRAINER_PASSWORD,
    email_confirm: true,
    user_metadata: { app: "lpa", signup_source: "lpa_panel" },
  });
  if (createError || !created.user) {
    throw new Error(
      `createTrainerFixture: auth.admin.createUser failed: ${createError?.message ?? "no user"}`,
    );
  }
  const userId = created.user.id;

  await waitForTrainerRow(admin, userId);
  setTrainerFirstReportingMonth(userId, E2E_FIRST_REPORTING_MONTH);

  const client = createClient<Database>(url, anon, {
    db: { schema: "lpa" },
  });
  const { error: signInError } = await client.auth.signInWithPassword({
    email,
    password: TRAINER_PASSWORD,
  });
  if (signInError) {
    throw new Error(`createTrainerFixture: sign-in failed: ${signInError.message}`);
  }

  return { userId, email, client };
}

export async function createFacilityFixture(
  trainer: TrainerFixture,
  overrides: FacilityFixtureOverrides & { markSubmitReady?: boolean } = {},
): Promise<string> {
  const token = crypto.randomUUID().slice(0, 8);
  const name = overrides.name ?? `Placówka test ${token}`;
  const kind = overrides.kind ?? "school";
  const { data, error } = await trainer.client
    .from("facilities")
    .insert({
      name,
      kind,
      owner_trainer_id: trainer.userId,
      city: overrides.city ?? "Miasto testowe",
      postal_code: overrides.postalCode ?? "00-000",
      phone: overrides.phone ?? "123456789",
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(`createFacilityFixture: ${error.message}`);
  }
  if (overrides.markSubmitReady !== false) {
    markFacilitySqlSubmitReady(data.id);
  }
  return data.id;
}

/** Aligns a facility row with lpa.facility_is_complete (v2 five-field rule) for submit integration tests. */
export function markFacilitySqlSubmitReady(facilityId: string): void {
  const id = assertUuid(facilityId);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  execPsql(
    dbUrl,
    `
      UPDATE lpa.facilities
      SET kind = 'primary_school', voivodeship_code = 'mazowieckie'
      WHERE id = :'id'::uuid;
    `,
    { id },
  );
}

/** Fills E08 v2 workshop columns so lpa.submit_monthly_report accepts the row. */
/**
 * Local test DB only: null `delivery_end_date` after submit for export fixtures.
 * Bypasses submitted-month workshop triggers (BUG-007 blocks admin JWT updates).
 */
export function setWorkshopDeliveryEndDateNullSql(workshopId: string): void {
  const id = assertUuid(workshopId);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  execPsql(
    dbUrl,
    `
      SET session_replication_role = replica;
      UPDATE lpa.workshops SET delivery_end_date = NULL WHERE id = :'id'::uuid;
      RESET session_replication_role;
    `,
    { id },
  );
}

export function markWorkshopV2SubmitReady(workshopId: string): void {
  const id = assertUuid(workshopId);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  execPsql(
    dbUrl,
    `
      UPDATE lpa.workshops
      SET
        teaching_periods = COALESCE(teaching_periods, 2),
        delivery_date = COALESCE(delivery_date, report_month + 14),
        delivery_end_date = COALESCE(delivery_end_date, report_month + 14),
        funding_source_code = COALESCE(funding_source_code, 'school'),
        group_count = COALESCE(group_count, 1),
        classes = COALESCE(NULLIF(btrim(classes), ''), '3a'),
        age_from = COALESCE(age_from, 8),
        age_to = COALESCE(age_to, 10),
        children = COALESCE(children, 12),
        course_text = COALESCE(NULLIF(btrim(course_text), ''), 'Opis testowy.')
      WHERE id = :'id'::uuid;
    `,
    { id },
  );
}

export function setTrainerFirstReportingMonth(
  userId: string,
  month: string = E2E_FIRST_REPORTING_MONTH,
): void {
  setTrainerReportingMonthOnly(userId, month);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  execPsql(
    dbUrl,
    `
      UPDATE lpa.app_config
      SET reporting_start_month = :'month'::date
      WHERE id = true;
    `,
    { month },
  );
}

/** E04 obligation-window cases: adjust trainer month without changing seed app_config. */
export function setTrainerReportingMonthOnly(userId: string, month: string): void {
  const id = assertUuid(userId);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  execPsql(
    dbUrl,
    `
      ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
      UPDATE lpa.trainers
      SET first_reporting_month = :'month'::date
      WHERE id = :'id'::uuid;
      ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;
    `,
    { id, month },
  );
}

export function resolveLocalDatabaseUrl(): string {
  const raw =
    process.env.DB_URL ??
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
  return stripEnvQuotes(raw);
}

/** Oldest isolation uses now() minus four days; assumes a fresh `supabase start` as in CI (seed rows use default now() at seed time). */
const OLDEST_CREATED_AT_INTERVAL_DAYS = 4;

export function setFacilityCreatedAt(
  facilityId: string,
  mode: "newest" | "oldest" | Date,
): void {
  const id = assertUuid(facilityId);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);

  let timestamp: Date;
  if (mode === "newest") {
    timestamp = new Date(Date.now() + 60_000);
  } else if (mode === "oldest") {
    timestamp = new Date(
      Date.now() - OLDEST_CREATED_AT_INTERVAL_DAYS * 24 * 60 * 60 * 1000,
    );
  } else {
    timestamp = mode;
  }

  const ts = assertIso8601Timestamp(timestamp.toISOString());
  const sql =
    "UPDATE lpa.facilities SET created_at = :'ts'::timestamptz WHERE id = :'id'::uuid;";
  execPsql(dbUrl, sql, { id, ts });
}

export async function cleanupTrainerAndFacilities(input: {
  admin?: SupabaseClient;
  userIds?: string[];
  facilityIds?: string[];
}): Promise<void> {
  const admin = input.admin ?? createServiceRoleAdmin();
  const userIds = (input.userIds ?? []).map((userId) => assertUuid(userId));
  const facilityIds = (input.facilityIds ?? []).map((facilityId) => assertUuid(facilityId));

  if (userIds.length > 0 || facilityIds.length > 0) {
    const dbUrl = resolveLocalDatabaseUrl();
    assertLocalDatabaseUrl(dbUrl);
    const trainerIdsParam = userIds.length > 0 ? userIds.join(",") : "";
    const facilityIdsParam = facilityIds.length > 0 ? facilityIds.join(",") : "";
    const adminId = assertUuid(CLEANUP_ADMIN_USER_ID);
    const sql = `
      BEGIN;

      INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at
      )
      VALUES (
        :'admin_id'::uuid,
        '00000000-0000-0000-0000-000000000000',
        'authenticated',
        'authenticated',
        'cleanup-admin@example.com',
        'unused',
        now(),
        '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'),
        now(),
        now()
      )
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO lpa.trainers (
        id, first_name, last_name, activation_status, first_reporting_month
      )
      VALUES (
        :'admin_id'::uuid,
        'Cleanup',
        'Admin',
        'active',
        date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date
      )
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO lpa.user_roles (user_id, role)
      VALUES (:'admin_id'::uuid, 'admin')
      ON CONFLICT (user_id, role) DO NOTHING;

      SELECT set_config('lpa.cleanup.trainer_ids', :'trainer_ids', true);
      SELECT set_config('lpa.cleanup.facility_ids', :'facility_ids', true);

      DELETE FROM lpa.report_revisions rev
      WHERE rev.report_id IN (
        SELECT mr.id
        FROM lpa.monthly_reports mr
        WHERE current_setting('lpa.cleanup.trainer_ids', true) <> ''
          AND mr.trainer_id = ANY(
            string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
          )
      );

      DELETE FROM lpa.settlement_item_versions v
      USING lpa.settlement_items si
      WHERE v.item_id = si.id
        AND current_setting('lpa.cleanup.trainer_ids', true) <> ''
        AND si.trainer_id = ANY(
          string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
        );

      DELETE FROM lpa.item_reviews ir
      USING lpa.settlement_items si
      WHERE ir.item_id = si.id
        AND current_setting('lpa.cleanup.trainer_ids', true) <> ''
        AND si.trainer_id = ANY(
          string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
        );

      DELETE FROM lpa.settlement_items si
      WHERE current_setting('lpa.cleanup.trainer_ids', true) <> ''
        AND si.trainer_id = ANY(
          string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
        );

      DELETE FROM lpa.corrections c
      WHERE current_setting('lpa.cleanup.trainer_ids', true) <> ''
        AND c.trainer_id = ANY(
          string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
        );

      DELETE FROM lpa.monthly_reports mr
      WHERE current_setting('lpa.cleanup.trainer_ids', true) <> ''
        AND mr.trainer_id = ANY(
          string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
        );

      SELECT set_config(
        'request.jwt.claims',
        json_build_object('sub', :'admin_id', 'role', 'authenticated')::text,
        true
      );

      SET LOCAL ROLE authenticated;

      DELETE FROM lpa.workshop_documents d
      USING lpa.workshops w
      WHERE d.workshop_id = w.id
        AND (
          (
            current_setting('lpa.cleanup.trainer_ids', true) <> ''
            AND w.trainer_id = ANY(
              string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
            )
          )
          OR (
            current_setting('lpa.cleanup.facility_ids', true) <> ''
            AND w.facility_id = ANY(
              string_to_array(current_setting('lpa.cleanup.facility_ids', true), ',')::uuid[]
            )
          )
        );

      DELETE FROM lpa.workshops w
      WHERE (
          current_setting('lpa.cleanup.trainer_ids', true) <> ''
          AND w.trainer_id = ANY(
            string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[]
          )
        )
         OR (
          current_setting('lpa.cleanup.facility_ids', true) <> ''
          AND w.facility_id = ANY(
            string_to_array(current_setting('lpa.cleanup.facility_ids', true), ',')::uuid[]
          )
        );

      RESET ROLE;

      -- Ephemeral cleanup admin (inserted above): remove before COMMIT.
      DELETE FROM lpa.user_roles ur
      WHERE ur.user_id = :'admin_id'::uuid;

      DELETE FROM lpa.trainers t
      WHERE t.id = :'admin_id'::uuid;

      DELETE FROM auth.users u
      WHERE u.id = :'admin_id'::uuid;

      DELETE FROM lpa.facilities f
      WHERE (
          current_setting('lpa.cleanup.facility_ids', true) <> ''
          AND f.id = ANY(string_to_array(current_setting('lpa.cleanup.facility_ids', true), ',')::uuid[])
        )
         OR (
          current_setting('lpa.cleanup.trainer_ids', true) <> ''
          AND f.owner_trainer_id = ANY(string_to_array(current_setting('lpa.cleanup.trainer_ids', true), ',')::uuid[])
        );

      COMMIT;
    `;
    execPsql(dbUrl, sql, {
      admin_id: adminId,
      trainer_ids: trainerIdsParam,
      facility_ids: facilityIdsParam,
    });
  }

  for (const userId of userIds) {
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) {
      throw new Error(`cleanup user ${userId}: ${error.message}`);
    }
  }
}

export const hasLocalSupabaseForFixtures = (): boolean => {
  try {
    requireLocalSupabaseConfig();
    return true;
  } catch {
    return false;
  }
};

const SETTLEMENT_FIXTURE_AGREEMENT_ID = "a0000000-0000-4000-8000-00000000f4a1";
const SETTLEMENT_FIXTURE_CHILD_RATE_ID = "a0000000-0000-4000-8000-00000000f4c1";
const SETTLEMENT_FIXTURE_HOUR_RATE_ID = "a0000000-0000-4000-8000-00000000f4b1";

let settlementAgreementRatesEnsured = false;

/** Synthetic agreement rates for submit → settlement paths (BUG-017). Idempotent. */
export function ensureSettlementAgreementRates(): void {
  if (settlementAgreementRatesEnsured) {
    return;
  }
  insertSettlementAgreementRates();
  settlementAgreementRatesEnsured = true;
}

/** Synthetic agreement rates for submit → settlement integration paths (BUG-017). */
export function insertSettlementAgreementRates(options?: {
  childRateGrosz?: number;
  hourRateGrosz?: number;
}) {
  const childRateGrosz = options?.childRateGrosz ?? 100;
  const hourRateGrosz = options?.hourRateGrosz ?? 100;
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  assertUuid(SETTLEMENT_FIXTURE_AGREEMENT_ID);
  assertUuid(SETTLEMENT_FIXTURE_CHILD_RATE_ID);
  assertUuid(SETTLEMENT_FIXTURE_HOUR_RATE_ID);
  execPsql(
    dbUrl,
    `
      INSERT INTO lpa.agreements (id, code, name, valid)
      VALUES (
        :'agreement_id'::uuid,
        'integration-settlement-fixture',
        'Integration settlement fixture agreement',
        daterange('2020-01-01', NULL)
      )
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
      VALUES
        (
          :'child_rate_id'::uuid,
          :'agreement_id'::uuid,
          'child',
          'trainer_pays_foundation',
          :'child_rate_grosz'::int,
          daterange('2020-01-01', NULL)
        ),
        (
          :'hour_rate_id'::uuid,
          :'agreement_id'::uuid,
          'hour',
          'foundation_pays_trainer',
          :'hour_rate_grosz'::int,
          daterange('2020-01-01', NULL)
        )
      ON CONFLICT (id) DO NOTHING;
    `,
    {
      agreement_id: SETTLEMENT_FIXTURE_AGREEMENT_ID,
      child_rate_id: SETTLEMENT_FIXTURE_CHILD_RATE_ID,
      hour_rate_id: SETTLEMENT_FIXTURE_HOUR_RATE_ID,
      child_rate_grosz: String(childRateGrosz),
      hour_rate_grosz: String(hourRateGrosz),
    },
  );
}