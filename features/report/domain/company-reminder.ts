/** E03-REQ-10: invoice trainers without a company name see the month-list reminder (not contract). */
export function shouldShowCompanyReminder(profile: {
  settlementKind: string | null | undefined;
  companyName: string | null | undefined;
}): boolean {
  return profile.settlementKind === "invoice" && !(profile.companyName?.trim());
}