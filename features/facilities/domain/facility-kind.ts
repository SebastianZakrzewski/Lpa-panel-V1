import { ACTIVE_LAUNCH_FACILITY_KIND_CODES } from "@/features/facilities/domain/facility-launch-completeness";

export const KIND_REQUIRED_MESSAGE = "Wybierz rodzaj." as const;

const ACTIVE_KIND_SET = new Set<string>(ACTIVE_LAUNCH_FACILITY_KIND_CODES);

export function isActiveLaunchFacilityKindCode(code: string | null | undefined): boolean {
  return code != null && code !== "" && ACTIVE_KIND_SET.has(code);
}