import {
  ADMIN_BLANK_COMPANY,
  ADMIN_BLANK_CONTRACT_SETTLEMENT,
} from "@/features/admin/domain/admin-messages";
import { escapeWorkbookText } from "@/features/admin/domain/admin-export-workbook";

export type TrainerAdminDisplayNameInput = {
  settlementKind: string | null;
  firstName: string | null;
  lastName: string | null;
  companyName: string | null;
};

/** AD-108 / FR-127: contract trainers use personal names in admin lists and exports. */
export function trainerAdminDisplayName(input: TrainerAdminDisplayNameInput): string {
  if (input.settlementKind === "contract") {
    const given = input.firstName?.trim() ?? "";
    const family = input.lastName?.trim() ?? "";
    const combined = [given, family].filter(Boolean).join(" ");
    if (!combined) {
      return ADMIN_BLANK_CONTRACT_SETTLEMENT;
    }
    return combined;
  }

  const company = input.companyName?.trim() ?? "";
  if (!company) {
    return ADMIN_BLANK_COMPANY;
  }
  return company;
}

/** Excel cells use the same labels with formula injection guard. */
export function trainerAdminDisplayNameForExport(
  input: TrainerAdminDisplayNameInput,
): string {
  return escapeWorkbookText(trainerAdminDisplayName(input));
}