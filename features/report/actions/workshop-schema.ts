import { z } from "zod";

export const workshopModelSchema = z.enum(["kf", "own_unpaid", "own_paid"]);

const optionalDateField = z
  .string()
  .transform((value) => (value.trim() === "" ? null : value.slice(0, 10)))
  .nullable();

const optionalInt = z.number().int().nullable();
const optionalText = z
  .string()
  .transform((value) => {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  })
  .nullable();

export const saveWorkshopSchema = z
  .object({
    reportMonth: z.string().regex(/^\d{4}-\d{2}-01$/),
    reportId: z.string().uuid().optional(),
    reportVersion: z.number().int().positive().optional(),
    workshopId: z.string().uuid().optional(),
    version: z.number().int().positive().optional(),
    facilityId: z.string().uuid(),
    model: workshopModelSchema,
    children: optionalInt,
    teachingPeriods: optionalInt,
    deliveryDate: optionalDateField,
    deliveryEndDate: optionalDateField,
    fundingSourceCode: optionalText,
    fundingDescription: optionalText,
    foundationOrderNumber: optionalText,
    groupCount: optionalInt,
    classes: optionalText,
    ageFrom: optionalInt,
    ageTo: optionalInt,
    coTrainerText: optionalText,
    courseText: optionalText,
  })
  .strict();

export const submitReportSchema = z
  .object({
    reportId: z.string().uuid(),
    version: z.number().int().positive(),
    declared: z.literal(true),
  })
  .strict();