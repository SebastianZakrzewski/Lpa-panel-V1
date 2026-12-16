import { z } from "zod";

import {
  WORKSHOP_CLASSES_MAX_LENGTH,
  WORKSHOP_CO_TRAINER_MAX_LENGTH,
  WORKSHOP_COURSE_TEXT_MAX_LENGTH,
  WORKSHOP_FUNDING_DESCRIPTION_MAX_LENGTH,
} from "@/features/report/domain/workshop-report";

export const workshopModelSchema = z.enum(["kf", "own_unpaid", "own_paid"]);

const optionalDateField = z
  .union([z.string(), z.undefined()])
  .transform((value) => {
    if (value === undefined) {
      return null;
    }
    return value.trim() === "" ? null : value.slice(0, 10);
  })
  .nullable();

const optionalInt = z.union([z.number().int(), z.null(), z.undefined()]).transform((value) => {
  return value === undefined ? null : value;
});
const optionalText = z
  .union([z.string(), z.undefined()])
  .transform((value) => {
    if (value === undefined) {
      return null;
    }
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
  .strict()
  .superRefine((data, ctx) => {
    const checkMax = (
      value: string | null,
      max: number,
      path: keyof typeof data,
    ): void => {
      if (value !== null && value.length > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [path],
          message: "too_long",
        });
      }
    };
    checkMax(data.classes, WORKSHOP_CLASSES_MAX_LENGTH, "classes");
    checkMax(data.courseText, WORKSHOP_COURSE_TEXT_MAX_LENGTH, "courseText");
    checkMax(data.fundingDescription, WORKSHOP_FUNDING_DESCRIPTION_MAX_LENGTH, "fundingDescription");
    checkMax(data.coTrainerText, WORKSHOP_CO_TRAINER_MAX_LENGTH, "coTrainerText");
  });

export const submitReportSchema = z
  .object({
    reportId: z.string().uuid(),
    version: z.number().int().positive(),
    declared: z.literal(true),
  })
  .strict();