import { describe, expect, it } from "vitest";

import {
  countiesForVoivodeship,
  groupCountiesByVoivodeship,
} from "@/features/facilities/domain/facility-county-options";
import type { CountyOption } from "@/features/facilities/repositories/facility-dictionaries-repository";

const sampleCounties: CountyOption[] = [
  { voivodeshipCode: "mazowieckie", code: "warszawa", label: "Warszawa" },
  { voivodeshipCode: "mazowieckie", code: "piaseczynski", label: "powiat piaseczyński" },
  { voivodeshipCode: "malopolskie", code: "krakowski", label: "powiat krakowski" },
  { voivodeshipCode: "malopolskie", code: "krakow", label: "Kraków" },
];

describe("facility county options (E08-11-REQ-03)", () => {
  it("groups counties by voivodeship", () => {
    const grouped = groupCountiesByVoivodeship(sampleCounties);
    expect(grouped.get("mazowieckie")?.map((c) => c.code).sort()).toEqual([
      "piaseczynski",
      "warszawa",
    ]);
    expect(grouped.get("malopolskie")?.map((c) => c.code).sort()).toEqual(["krakow", "krakowski"]);
  });

  it("returns no options when voivodeship is empty", () => {
    const grouped = groupCountiesByVoivodeship(sampleCounties);
    expect(countiesForVoivodeship(grouped, "")).toEqual([]);
  });

  it("lists only counties for the selected voivodeship", () => {
    const grouped = groupCountiesByVoivodeship(sampleCounties);
    const mazowieckie = countiesForVoivodeship(grouped, "mazowieckie");
    expect(mazowieckie.every((c) => c.voivodeshipCode === "mazowieckie")).toBe(true);
    expect(mazowieckie).toHaveLength(2);
    expect(countiesForVoivodeship(grouped, "malopolskie")).toHaveLength(2);
    expect(countiesForVoivodeship(grouped, "dolnoslaskie")).toEqual([]);
  });
});