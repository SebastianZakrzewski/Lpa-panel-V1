import { ADMIN_BLANK_PROFILE_DATA } from "@/features/admin/domain/admin-messages";
import { escapeWorkbookText } from "@/features/admin/domain/admin-export-workbook";

export type TrainerAdminDisplayNameInput = {
  settlementKind: string | null;
  firstName: string | null;
  lastName: string | null;
  companyName: string | null;
  email?: string | null;
};

function combinedPersonalName(firstName: string | null, lastName: string | null): string {
  const given = firstName?.trim() ?? "";
  const family = lastName?.trim() ?? "";
  return [given, family].filter(Boolean).join(" ");
}

/** AD-108 / FR-127 / BUG-021: company (non-contract), then personal names, then email. */
export function trainerAdminDisplayName(input: TrainerAdminDisplayNameInput): string {
  if (input.settlementKind !== "contract") {
    const company = input.companyName?.trim() ?? "";
    if (company) {
      return company;
    }
  }

  const personal = combinedPersonalName(input.firstName, input.lastName);
  if (personal) {
    return personal;
  }

  const email = input.email?.trim() ?? "";
  if (email) {
    return email;
  }

  return ADMIN_BLANK_PROFILE_DATA;
}

/** Excel cells use the same labels with formula injection guard. */
export function trainerAdminDisplayNameForExport(
  input: TrainerAdminDisplayNameInput,
): string {
  return escapeWorkbookText(trainerAdminDisplayName(input));
}