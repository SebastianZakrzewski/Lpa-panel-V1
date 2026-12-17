import { describe, expect, it } from "vitest";

import {
  WORKSHOP_CALENDAR_FIRST_DAY_OF_WEEK,
  WORKSHOP_CALENDAR_LOCALE,
} from "@/features/report/components/moje-warsztaty-calendar-panel";

describe("workshop calendar locale (REQ-15-10..12, W6)", () => {
  it("pins pl-PL and Monday as the first weekday", () => {
    expect(WORKSHOP_CALENDAR_LOCALE).toBe("pl-PL");
    expect(WORKSHOP_CALENDAR_FIRST_DAY_OF_WEEK).toBe("mon");
  });
});