import { describe, expect, it } from "vitest";

import { isExcludedAutomatedEmail } from "@/lib/mail/recipient-filter";

describe("isExcludedAutomatedEmail", () => {
  const technical = new Set(["backup@example.com"]);

  it("excludes blank, technical, @example.com and *.invalid domains", () => {
    expect(isExcludedAutomatedEmail("", technical)).toBe(true);
    expect(isExcludedAutomatedEmail(null, technical)).toBe(true);
    expect(isExcludedAutomatedEmail(" BACKUP@example.com ", technical)).toBe(true);
    expect(isExcludedAutomatedEmail("trainer@example.com", technical)).toBe(true);
    expect(isExcludedAutomatedEmail("a@mail.invalid", technical)).toBe(true);
    expect(isExcludedAutomatedEmail("b@sub.host.invalid", technical)).toBe(true);
  });

  it("allows a normal inbox", () => {
    expect(isExcludedAutomatedEmail("trener@firma.test", technical)).toBe(false);
  });
});