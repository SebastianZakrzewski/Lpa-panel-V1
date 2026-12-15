import { z } from "zod";

export const workshopModelSchema = z.enum(["kf", "own_unpaid", "own_paid"]);

export const saveWorkshopSchema = z
  .object({
    reportMonth: z.string().regex(/^\d{4}-\d{2}-01$/),
    reportId: z.string().uuid().optional(),
    reportVersion: z.number().int().positive().optional(),
    workshopId: z.string().uuid().optional(),
    version: z.number().int().positive().optional(),
    facilityId: z.string().uuid(),
    model: workshopModelSchema,
    children: z.number().int().min(1).nullable(),
    teachingPeriods: z.number().int().min(1).nullable(),
    deliveryDate: z.string().min(10),
    deliveryEndDate: z.string().min(10),
  })
  .strict();

export const submitReportSchema = z
  .object({
    reportId: z.string().uuid(),
    version: z.number().int().positive(),
  })
  .strict();