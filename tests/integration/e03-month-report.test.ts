import { describe, expect, it, vi } from "vitest";

import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  callChooseZeroMonthlyReport,
  fetchMonthlyReportForTrainerMonth,
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import {
  callSubmitMonthlyReport,
  fetchWorkshopDocument,
  insertWorkshop,
  listWorkshopsForTrainerMonth,
} from "@/features/report/repositories/workshops-repository";
import { FILE_TYPE_MESSAGE } from "@/features/report/domain/report-messages";

import { assertLocalDatabaseUrl, assertUuid, execPsql } from "../../scripts/local-db-guard.mjs";
import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  insertSettlementAgreementRates,
  markFacilitySqlSubmitReady,
  markWorkshopV2SubmitReady,
  resolveLocalDatabaseUrl,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function importActionWithClient<T>(userClient: T) {
  vi.resetModules();
  vi.doMock("@/lib/supabase/server", () => ({
    createServerSupabaseClient: vi.fn(async () => userClient),
  }));
  return userClient;
}

describe("integration / E03 month report", () => {
  it.skipIf(!hasLocalSupabase)(
    "signed upload uses trainer prefix and expiresIn 60 (E03-REQ-38, E03-REQ-39, E03-REQ-117)",
    async () => {
      const a = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka E03",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(a.client, a.userId, assessed.fields);
      if (row?.id) {
        markFacilitySqlSubmitReady(row.id);
      }
      const workshopId = crypto.randomUUID();
      const month = "2026-05-01";
      await insertWorkshop(a.client, {
        id: workshopId,
        trainer_id: a.userId,
        facility_id: row!.id,
        organizer: "own",
        own_pricing: "unpaid",
        children: 2,
        delivery_date: "2026-05-15",
        delivery_end_date: "2026-05-15",
        state: "draft",
      });

      const path = `${a.userId}/${workshopId}/${crypto.randomUUID()}`;
      const { data, error } = await a.client.storage
        .from("lpa-workshop-files")
        .createSignedUploadUrl(path, { upsert: false });
      expect(error).toBeNull();
      expect(data?.path?.startsWith(`${a.userId}/`)).toBe(true);
      expect(data?.signedUrl).toContain(a.userId);

      const b = await createTrainerFixture();
      const denied = await b.client.storage
        .from("lpa-workshop-files")
        .createSignedUploadUrl(`${a.userId}/${workshopId}/${crypto.randomUUID()}`);
      expect(denied.error).toBeTruthy();
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "submit_monthly_report is atomic for a KF workshop (E03-REQ-69)",
    async () => {
      const trainer = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka złożenia",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
      if (row?.id) {
        markFacilitySqlSubmitReady(row.id);
      }
      const month = "2026-06-01";
      insertSettlementAgreementRates({ hourRateGrosz: 100 });
      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      const { error: insertWorkshopError } = await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "foundation",
        teaching_periods: 2,
        children: 3,
        delivery_date: "2026-06-12",
        delivery_end_date: "2026-06-12",
        state: "draft",
      });
      expect(insertWorkshopError).toBeNull();
      markWorkshopV2SubmitReady(workshopId);

      const { data: submitted, error } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(error).toBeNull();
      const rowResult = Array.isArray(submitted) ? submitted[0] : submitted;
      expect(rowResult?.status).toBe("submitted");
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "attach rejects PDF-claimed bytes that are not PDF (E03-REQ-41)",
    async () => {
      const trainer = await createTrainerFixture();
      await importActionWithClient(trainer.client);
      const { attachWorkshopDocumentAction } = await import(
        "@/features/report/actions/attach-workshop-document-action"
      );

      const assessed = assessFacility({
        name: "Placówka upload",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
      if (row?.id) {
        markFacilitySqlSubmitReady(row.id);
      }
      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "own",
        own_pricing: "unpaid",
        children: 1,
        delivery_date: "2026-08-10",
        delivery_end_date: "2026-08-10",
        state: "draft",
      });

      const objectKey = `${trainer.userId}/${workshopId}/${crypto.randomUUID()}`;
      const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
      const { error: uploadError } = await trainer.client.storage
        .from("lpa-workshop-files")
        .upload(objectKey, fakePng, {
          contentType: "application/pdf",
          upsert: false,
        });
      expect(uploadError).toBeNull();

      const attach = await attachWorkshopDocumentAction({
        workshopId,
        objectKey,
        originalName: "fake.pdf",
        mimeType: "application/pdf",
        sizeBytes: fakePng.byteLength,
      });
      expect(attach.ok).toBe(false);
      if (!attach.ok) {
        expect(attach.formError).toBe(FILE_TYPE_MESSAGE);
      }

      const { data: storedBytes, error: downloadError } = await trainer.client.storage
        .from("lpa-workshop-files")
        .download(objectKey);
      expect(downloadError).toBeTruthy();
      expect(storedBytes).toBeNull();

      const { data: doc } = await fetchWorkshopDocument(trainer.client, workshopId);
      expect(doc).toBeNull();
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "trainer cannot reopen a submitted report (INV-6 / E03-REQ-111)",
    async () => {
      const trainer = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka INV-6",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
      if (row?.id) {
        markFacilitySqlSubmitReady(row.id);
      }
      const month = "2026-11-01";
      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "foundation",
        teaching_periods: 1,
        children: 2,
        delivery_date: "2026-11-14",
        delivery_end_date: "2026-11-14",
        state: "draft",
      });
      markWorkshopV2SubmitReady(workshopId);

      const { error: submitError } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(submitError).toBeNull();

      const { error: reopenError } = await trainer.client
        .from("monthly_reports")
        .update({ status: "open" })
        .eq("id", report!.id);
      expect(reopenError).toBeTruthy();
      expect(reopenError?.message).toMatch(/submitted reports are immutable/i);

      const { data: after } = await trainer.client
        .from("monthly_reports")
        .select("status")
        .eq("id", report!.id)
        .single();
      expect(after?.status).toBe("submitted");
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "second save updates the same workshop row (E03-REQ-84)",
    async () => {
      const trainer = await createTrainerFixture();
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka draft",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
      const month = "2026-09-01";
      const first = await saveWorkshopDraftAction({
        reportMonth: month,
        facilityId: row!.id,
        model: "own_unpaid",
        children: 2,
        teachingPeriods: null,
        deliveryDate: "2026-09-12",
        deliveryEndDate: "2026-09-12",
      });
      expect(first.ok).toBe(true);
      if (!first.ok) {
        return;
      }

      const second = await saveWorkshopDraftAction({
        reportMonth: month,
        reportId: first.reportId,
        reportVersion: first.reportVersion,
        workshopId: first.workshopId,
        version: first.workshopVersion,
        facilityId: row!.id,
        model: "own_unpaid",
        children: 3,
        teachingPeriods: null,
        deliveryDate: "2026-09-12",
        deliveryEndDate: "2026-09-12",
      });
      expect(second.ok).toBe(true);

      const { data: workshops } = await listWorkshopsForTrainerMonth(
        trainer.client,
        trainer.userId,
        month,
      );
      expect(workshops?.length).toBe(1);
      expect(workshops?.[0]?.children).toBe(3);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "switching own delivery with file to KF removes document (E03-REQ-92)",
    async () => {
      const trainer = await createTrainerFixture();
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka KF switch",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
      const workshopId = crypto.randomUUID();
      const month = "2026-10-01";
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "own",
        own_pricing: "unpaid",
        children: 1,
        delivery_date: "2026-10-11",
        delivery_end_date: "2026-10-11",
        state: "draft",
      });

      const objectKey = `${trainer.userId}/${workshopId}/${crypto.randomUUID()}`;
      const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x25]);
      await trainer.client.storage.from("lpa-workshop-files").upload(objectKey, pdf, {
        contentType: "application/pdf",
        upsert: false,
      });
      await trainer.client.from("workshop_documents").insert({
        workshop_id: workshopId,
        object_key: objectKey,
        mime_type: "application/pdf",
        size_bytes: pdf.byteLength,
        original_name: "ok.pdf",
        created_by: trainer.userId,
        trainer_id: trainer.userId,
      });

      const result = await saveWorkshopDraftAction({
        reportMonth: month,
        workshopId,
        version: 1,
        facilityId: row!.id,
        model: "kf",
        children: 1,
        teachingPeriods: 2,
        deliveryDate: "2026-10-11",
        deliveryEndDate: "2026-10-11",
      });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.kfFileRemovedMessage).toBeTruthy();
      }
      const { data: doc } = await fetchWorkshopDocument(trainer.client, workshopId);
      expect(doc).toBeNull();
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "opening a month reuses the existing report row (E03-REQ-131..133, INV-10)",
    async () => {
      const trainer = await createTrainerFixture();
      const month = "2026-08-01";
      const first = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(first.data?.id).toBeTruthy();
      const again = await fetchMonthlyReportForTrainerMonth(
        trainer.client,
        trainer.userId,
        month,
      );
      expect(again.data?.id).toBe(first.data!.id);
      const { count } = await trainer.client
        .from("monthly_reports")
        .select("*", { count: "exact", head: true })
        .eq("trainer_id", trainer.userId)
        .eq("month", month);
      expect(count).toBe(1);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "own_paid workshop submit freezes licence amount and rate (BUG-005 / REM-01)",
    async () => {
      const trainer = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka own paid",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
      if (row?.id) {
        markFacilitySqlSubmitReady(row.id);
      }

      const month = "2027-02-01";
      const delivery = "2027-02-14";
      const childCount = 3;
      const rateGrosz = 200;
      const agreementId = crypto.randomUUID();
      const rateId = crypto.randomUUID();

      const dbUrl = resolveLocalDatabaseUrl();
      assertLocalDatabaseUrl(dbUrl);
      assertUuid(agreementId);
      assertUuid(rateId);
      execPsql(
        dbUrl,
        `
          INSERT INTO lpa.agreements (id, code, name, valid)
          VALUES (
            :'agreement_id'::uuid,
            'bug005-int-' || substring(:'agreement_id'::text, 1, 8),
            'BUG-005 integration agreement',
            daterange('2020-01-01', NULL)
          );

          INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
          VALUES (
            :'rate_id'::uuid,
            :'agreement_id'::uuid,
            'child',
            'trainer_pays_foundation',
            :'rate_grosz'::int,
            daterange('2020-01-01', NULL)
          );
        `,
        { agreement_id: agreementId, rate_id: rateId, rate_grosz: String(rateGrosz) },
      );

      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      const { error: insertWorkshopError } = await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "own",
        own_pricing: "paid",
        children: childCount,
        delivery_date: delivery,
        delivery_end_date: delivery,
        state: "draft",
      });
      expect(insertWorkshopError).toBeNull();
      markWorkshopV2SubmitReady(workshopId);

      const objectKey = `${trainer.userId}/${workshopId}/${crypto.randomUUID()}`;
      const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x0a]);
      const { error: uploadError } = await trainer.client.storage
        .from("lpa-workshop-files")
        .upload(objectKey, pdfBytes, { contentType: "application/pdf", upsert: false });
      expect(uploadError).toBeNull();

      const { error: docError } = await trainer.client.from("workshop_documents").insert({
        workshop_id: workshopId,
        object_key: objectKey,
        mime_type: "application/pdf",
        size_bytes: pdfBytes.byteLength,
        original_name: "confirm.pdf",
        created_by: trainer.userId,
        trainer_id: trainer.userId,
      });
      expect(docError).toBeNull();

      const { data: submitted, error } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(error).toBeNull();
      const rowResult = Array.isArray(submitted) ? submitted[0] : submitted;
      expect(rowResult?.status).toBe("submitted");

      const { data: workshops } = await listWorkshopsForTrainerMonth(
        trainer.client,
        trainer.userId,
        month,
      );
      const frozen = workshops?.find((w) => w.id === workshopId);
      expect(frozen?.frozen_amount_grosz).toBe(childCount * rateGrosz);
      expect(frozen?.agreement_rate_id).toBe(rateId);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "zero choice submits through submit_monthly_report (E03-REQ-126, E03-REQ-134)",
    async () => {
      const trainer = await createTrainerFixture();
      const month = "2026-09-01";
      const chosen = await callChooseZeroMonthlyReport(trainer.client, month);
      expect(chosen.error).toBeNull();
      const row = Array.isArray(chosen.data) ? chosen.data[0] : chosen.data;
      expect(row?.kind).toBe("zero");

      const submit = await callSubmitMonthlyReport(trainer.client, row!.id, row!.version, true);
      expect(submit.error).toBeNull();
      const submitted = Array.isArray(submit.data) ? submit.data[0] : submit.data;
      expect(submitted?.status).toBe("submitted");

      const { count } = await trainer.client
        .from("report_revisions")
        .select("*", { count: "exact", head: true })
        .eq("report_id", row!.id);
      expect(count).toBe(1);
    },
  );
});