import { z } from "zod";

export const companyProfileSchema = z.object({
  companyName: z.string().optional(),
  companyTaxId: z.string().optional(),
  companyAddress: z.string().optional(),
});

export type CompanyProfileFormInput = z.infer<typeof companyProfileSchema>;