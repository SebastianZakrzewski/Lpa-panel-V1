import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { insertOpenWorkshopsReport } from "@/features/report/repositories/monthly-reports-repository";
import {
  callSubmitMonthlyReport,
  insertWorkshop,
} from "@/features/report/repositories/workshops-repository";
import {
  assertLocalDatabaseUrl,
  assertUuid,
  execPsql,
} from "../../scripts/local-db-guard.mjs";
import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  markFacilitySqlSubmitReady,
  markWorkshopV2SubmitReady,
  resolveLocalDatabaseUrl,
  type TrainerFixture,
} from "../../tests/support/fixtures";

export type AdminMatrixMonthSeed = {
  monthIso: string;
  monthQuery: string;
  submitted: {
    trainer: TrainerFixture;
    companyLabel: string;
    facilityName: string;
    children: number;
  };
  draft: {
    trainer: TrainerFixture;
    companyLabel: string;
    hiddenFacilityName: string;
  };
  cleanup: () => Promise<void>;
};

function setTrainerCompanyName(userId: string, companyName: string): void {
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  execPsql(
    dbUrl,
    `
      ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
      UPDATE lpa.trainers SET company_name = :'company' WHERE id = :'id'::uuid;
      ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;
    `,
    { id: assertUuid(userId), company: companyName },
  );
}

function deliveryDateInMonth(monthIso: string): string {
  return `${monthIso.slice(0, 7)}-12`;
}

async function seedSubmittedTrainer(
  companyLabel: string,
  facilityName: string,
  monthIso: string,
  children: number,
): Promise<{ trainer: TrainerFixture; facilityId: string }> {
  const trainer = await createTrainerFixture();
  setTrainerCompanyName(trainer.userId, companyLabel);

  const assessed = assessFacility({
    name: facilityName,
    kind: "school",
    city: "Miasto",
    postalCode: "00-000",
    phone: "123456789",
  });
  if (!assessed.ok) {
    throw new Error("assessFacility failed for matrix seed");
  }
  const { row: facility } = await insertFacilityForOwner(
    trainer.client,
    trainer.userId,
    assessed.fields,
  );
  if (!facility) {
    throw new Error("insertFacilityForOwner failed");
  }
  markFacilitySqlSubmitReady(facility.id);

  const { data: report, error: reportError } = await insertOpenWorkshopsReport(
    trainer.client,
    trainer.userId,
    monthIso,
  );
  if (reportError || !report) {
    throw new Error(`insertOpenWorkshopsReport: ${reportError?.message ?? "no row"}`);
  }

  const workshopId = crypto.randomUUID();
  const delivery = deliveryDateInMonth(monthIso);
  const { error: workshopError } = await insertWorkshop(trainer.client, {
    id: workshopId,
    trainer_id: trainer.userId,
    facility_id: facility.id,
    organizer: "foundation",
    children,
    teaching_periods: 2,
    delivery_date: delivery,
    delivery_end_date: delivery,
    state: "draft",
  });
  if (workshopError) {
    throw new Error(`insertWorkshop: ${workshopError.message}`);
  }
  markWorkshopV2SubmitReady(workshopId);

  const { data: submitted, error: submitError } = await callSubmitMonthlyReport(
    trainer.client,
    report.id,
    report.version,
    true,
  );
  if (submitError) {
    throw new Error(`callSubmitMonthlyReport: ${submitError.message}`);
  }
  const row = Array.isArray(submitted) ? submitted[0] : submitted;
  if (row?.status !== "submitted") {
    throw new Error(`expected submitted status, got ${row?.status ?? "null"}`);
  }

  return { trainer, facilityId: facility.id };
}

async function seedDraftTrainer(
  companyLabel: string,
  hiddenFacilityName: string,
  monthIso: string,
): Promise<{ trainer: TrainerFixture; facilityId: string }> {
  const trainer = await createTrainerFixture();
  setTrainerCompanyName(trainer.userId, companyLabel);

  const assessed = assessFacility({
    name: hiddenFacilityName,
    kind: "school",
    city: "Miasto",
    postalCode: "00-000",
    phone: "987654321",
  });
  if (!assessed.ok) {
    throw new Error("assessFacility failed for draft seed");
  }
  const { row: facility } = await insertFacilityForOwner(
    trainer.client,
    trainer.userId,
    assessed.fields,
  );
  if (!facility) {
    throw new Error("insertFacilityForOwner failed");
  }

  const { data: report, error: reportError } = await insertOpenWorkshopsReport(
    trainer.client,
    trainer.userId,
    monthIso,
  );
  if (reportError || !report) {
    throw new Error(`insertOpenWorkshopsReport: ${reportError?.message ?? "no row"}`);
  }

  const workshopId = crypto.randomUUID();
  const delivery = deliveryDateInMonth(monthIso);
  const { error: workshopError } = await insertWorkshop(trainer.client, {
    id: workshopId,
    trainer_id: trainer.userId,
    facility_id: facility.id,
    organizer: "foundation",
    children: 9,
    teaching_periods: 1,
    delivery_date: delivery,
    delivery_end_date: delivery,
    state: "draft",
  });
  if (workshopError) {
    throw new Error(`insertWorkshop draft: ${workshopError.message}`);
  }

  return { trainer, facilityId: facility.id };
}

/** One submitted and one draft trainer for the given month (deterministic labels). */
export async function seedAdminMatrixMonthPair(
  monthIso: string,
  monthQuery: string,
): Promise<AdminMatrixMonthSeed> {
  const token = crypto.randomUUID().slice(0, 8);
  const submittedCompany = `E06 matrix złożony ${token}`;
  const draftCompany = `E06 matrix szkic ${token}`;
  const submittedFacility = `Placówka złożona ${token}`;
  const hiddenFacility = `Placówka ukryta szkic ${token}`;

  const submitted = await seedSubmittedTrainer(
    submittedCompany,
    submittedFacility,
    monthIso,
    4,
  );
  const draft = await seedDraftTrainer(draftCompany, hiddenFacility, monthIso);

  return {
    monthIso,
    monthQuery,
    submitted: {
      trainer: submitted.trainer,
      companyLabel: submittedCompany,
      facilityName: submittedFacility,
      children: 4,
    },
    draft: {
      trainer: draft.trainer,
      companyLabel: draftCompany,
      hiddenFacilityName: hiddenFacility,
    },
    cleanup: async () => {
      await cleanupTrainerAndFacilities({
        userIds: [submitted.trainer.userId, draft.trainer.userId],
        facilityIds: [submitted.facilityId, draft.facilityId],
      });
    },
  };
}