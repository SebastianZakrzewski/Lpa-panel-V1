import { COMPANY_NAME_FALLBACK } from "@/features/facilities/domain/facility-messages";

export function formatOwnerCompanyName(companyName: string | null | undefined): string {
  const trimmed = (companyName ?? "").trim();
  return trimmed.length > 0 ? trimmed : COMPANY_NAME_FALLBACK;
}