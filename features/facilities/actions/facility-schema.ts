import { z } from "zod";

const optionalText = z
  .string()
  .optional()
  .transform((v) => v ?? "");

export const saveFacilitySchema = z
  .object({
    id: z.string().uuid().optional(),
    name: z.string().optional(),
    kind: optionalText,
    city: optionalText,
    postalCode: optionalText,
    street: optionalText,
    voivodeshipCode: optionalText,
    countyCode: optionalText,
    rspo: optionalText,
    website: optionalText,
    contactPerson: optionalText,
    contactPosition: optionalText,
    phone: optionalText,
    email: optionalText,
    note: optionalText,
  })
  .strict();

export type SaveFacilityFormInput = z.infer<typeof saveFacilitySchema>;