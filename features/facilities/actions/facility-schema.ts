import { z } from "zod";

import { FACILITY_KINDS } from "@/features/facilities/domain/facility-kind";

const kindSchema = z
  .string()
  .optional()
  .transform((v) => v ?? "");

export const saveFacilitySchema = z
  .object({
    id: z.string().uuid().optional(),
    name: z.string().optional(),
    kind: kindSchema,
    city: z.string().optional(),
    postalCode: z.string().optional(),
    street: z.string().optional(),
    contactPerson: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().optional(),
    note: z.string().optional(),
    owner_trainer_id: z.unknown().optional(),
    archived_at: z.unknown().optional(),
    created_at: z.unknown().optional(),
  })
  .strict();

export type SaveFacilityFormInput = z.infer<typeof saveFacilitySchema>;

export function isFacilityKindCode(value: string): value is (typeof FACILITY_KINDS)[number] {
  return (FACILITY_KINDS as readonly string[]).includes(value);
}