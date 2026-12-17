import { z } from "zod";

export const companyProfileSchema = z
  .object({
    companyName: z.string().optional(),
    companyTaxId: z.string().optional(),
    companyAddress: z.string().optional(),
    companyPhone: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    billingEmail: z.string().optional(),
    settlementKind: z.string().optional(),
  })
  .strict();

export type CompanyProfileFormInput = z.infer<typeof companyProfileSchema>;