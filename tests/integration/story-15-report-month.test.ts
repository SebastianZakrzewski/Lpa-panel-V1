import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  listWorkshopsForTrainerMonth,
} from "@/features/report/repositories/workshops-repository";
import { REPORT_MONTH_MISMATCH_MESSAGE } from "@/features/report/domain/workshop-report";

import { execPsql } from "../../scripts/local-db-guard.mjs";
import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  resolveLocalDatabaseUrl,
  setTrainerFirstReportingMonth,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function importActionWithClient<T>(userClient: T) {
  vi.resetModules();
  vi.doMock("@/lib/supabase/server", () => ({
    createServerSupabaseClient: vi.fn(async () => userClient),
  }));
  return userClient;
}

function readReportingStartMonth(): string {
  const dbUrl = resolveLocalDatabaseUrl();
  return execPsql(
    dbUrl,
    "SELECT reporting_start_month::text FROM lpa.app_config WHERE id = true;",
  ).trim();
}

function restoreReportingStartMonth(monthIso: string): void {
  const dbUrl = resolveLocalDatabaseUrl();
  execPsql(
    dbUrl,
    `
      UPDATE lpa.app_config
      SET reporting_start_month = :'month'::date
      WHERE id = true;
    `,
    { month: monthIso },
  );
}

describe("integration / story 15 report month", () => {
  const trainerIds: string[] = [];
  let reportingStartMonthSnapshot: string;

  beforeAll(() => {
    if (!hasLocalSupabase) {
      return;
    }
    reportingStartMonthSnapshot = readReportingStartMonth();
  });

  afterEach(async () => {
    if (!hasLocalSupabase) {
      return;
    }
    for (const userId of trainerIds) {
      await cleanupTrainerAndFacilities({ userIds: [userId] });
    }
    trainerIds.length = 0;
    restoreReportingStartMonth(reportingStartMonthSnapshot);
  });

  it.skipIf(!hasLocalSupabase)(
    "insert picks delivery month when that open month differs from client shell (REQ-15-05)",
    async () => {
      const trainer = await createTrainerFixture();
      trainerIds.push(trainer.userId);
      setTrainerFirstReportingMonth(trainer.userId, "2026-10-01");
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka insert delivery",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row: facility } = await insertFacilityForOwner(
        trainer.client,
        trainer.userId,
        assessed.fields,
      );

      const result = await saveWorkshopDraftAction({
        reportMonth: "2026-10-01",
        facilityId: facility!.id,
        model: "own_unpaid",
        children: null,
        teachingPeriods: null,
        deliveryDate: "2026-11-12",
        deliveryEndDate: "2026-11-12",
      });
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }
      expect(result.reportMonth).toBe("2026-11-01");

      const { data: rows } = await listWorkshopsForTrainerMonth(
        trainer.client,
        trainer.userId,
        "2026-11-01",
      );
      expect(rows?.some((row) => row.id === result.workshopId)).toBe(true);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "dateless insert stores newest open obligation month, not client shell (W2)",
    async () => {
      const trainer = await createTrainerFixture();
      trainerIds.push(trainer.userId);
      setTrainerFirstReportingMonth(trainer.userId, "2026-10-01");
      await importActionWithClient(trainer.client);
      const { listOpenObligationMonthIsosForTrainer } = await import(
        "@/features/report/server/list-open-obligation-months"
      );
      const openMonths = await listOpenObligationMonthIsosForTrainer(trainer.userId);
      expect(openMonths.length).toBeGreaterThan(0);
      const newestOpen = openMonths[0]!;
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka dateless insert",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row: facility } = await insertFacilityForOwner(
        trainer.client,
        trainer.userId,
        assessed.fields,
      );

      const result = await saveWorkshopDraftAction({
        reportMonth: "2026-10-01",
        facilityId: facility!.id,
        model: "own_unpaid",
        children: null,
        teachingPeriods: null,
        deliveryDate: null,
        deliveryEndDate: null,
      });
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }
      expect(result.reportMonth).toBe(newestOpen);
      expect(result.reportMonth).not.toBe("2026-10-01");

      const { data: row } = await trainer.client
        .from("workshops")
        .select("report_month")
        .eq("id", result.workshopId)
        .single();
      expect(row?.report_month).toBe(newestOpen);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "update rejects another open obligation month in the payload (REQ-15-08)",
    async () => {
      const trainer = await createTrainerFixture();
      trainerIds.push(trainer.userId);
      setTrainerFirstReportingMonth(trainer.userId, "2026-10-01");
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka tamper month",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row: facility } = await insertFacilityForOwner(
        trainer.client,
        trainer.userId,
        assessed.fields,
      );

      const storedMonth = "2026-12-01";
      const first = await saveWorkshopDraftAction({
        reportMonth: storedMonth,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 2,
        teachingPeriods: null,
        deliveryDate: "2026-12-08",
        deliveryEndDate: "2026-12-08",
      });
      expect(first.ok).toBe(true);
      if (!first.ok) {
        return;
      }

      const tampered = await saveWorkshopDraftAction({
        reportMonth: "2026-11-01",
        reportId: first.reportId,
        reportVersion: first.reportVersion,
        workshopId: first.workshopId,
        version: first.workshopVersion,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 2,
        teachingPeriods: null,
        deliveryDate: "2026-12-08",
        deliveryEndDate: "2026-12-08",
      });
      expect(tampered.ok).toBe(false);
      if (tampered.ok) {
        return;
      }
      expect(tampered.fieldErrors?.deliveryDate).toBe(REPORT_MONTH_MISMATCH_MESSAGE);

      const { data: row } = await trainer.client
        .from("workshops")
        .select("report_month")
        .eq("id", first.workshopId)
        .single();
      expect(row?.report_month).toBe(storedMonth);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "rejects workshop id without version (no row change)",
    async () => {
      const trainer = await createTrainerFixture();
      trainerIds.push(trainer.userId);
      setTrainerFirstReportingMonth(trainer.userId, "2026-12-01");
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka partial update",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row: facility } = await insertFacilityForOwner(
        trainer.client,
        trainer.userId,
        assessed.fields,
      );

      const first = await saveWorkshopDraftAction({
        reportMonth: "2026-12-01",
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 1,
        teachingPeriods: null,
        deliveryDate: "2026-12-08",
        deliveryEndDate: "2026-12-08",
      });
      expect(first.ok).toBe(true);
      if (!first.ok) {
        return;
      }

      const { count: beforeCount } = await trainer.client
        .from("workshops")
        .select("id", { count: "exact", head: true })
        .eq("trainer_id", trainer.userId);

      const invalid = await saveWorkshopDraftAction({
        reportMonth: "2026-12-01",
        workshopId: first.workshopId,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 1,
        teachingPeriods: null,
        deliveryDate: "2026-12-08",
        deliveryEndDate: "2026-12-08",
      });
      expect(invalid.ok).toBe(false);

      const { data: row } = await trainer.client
        .from("workshops")
        .select("report_month, version")
        .eq("id", first.workshopId)
        .single();
      expect(row?.report_month).toBe("2026-12-01");
      expect(row?.version).toBe(first.workshopVersion);

      const { count: afterCount } = await trainer.client
        .from("workshops")
        .select("id", { count: "exact", head: true })
        .eq("trainer_id", trainer.userId);
      expect(afterCount).toBe(beforeCount);
    },
  );

});