import type { CountyOption } from "@/features/facilities/repositories/facility-dictionaries-repository";

/** Group county dictionary rows by voivodeship for dependent select (FR-76). */
export function groupCountiesByVoivodeship(
  counties: readonly CountyOption[],
): Map<string, CountyOption[]> {
  const map = new Map<string, CountyOption[]>();
  for (const county of counties) {
    const list = map.get(county.voivodeshipCode) ?? [];
    list.push(county);
    map.set(county.voivodeshipCode, list);
  }
  return map;
}

/** Counties shown when a voivodeship is selected; empty when none (E08-11-REQ-03). */
export function countiesForVoivodeship(
  countiesByVoivodeship: ReadonlyMap<string, CountyOption[]>,
  voivodeshipCode: string,
): CountyOption[] {
  if (voivodeshipCode === "") {
    return [];
  }
  return countiesByVoivodeship.get(voivodeshipCode) ?? [];
}