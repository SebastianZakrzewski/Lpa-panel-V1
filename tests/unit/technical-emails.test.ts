import { describe, expect, it } from "vitest";

import {
  isTechnicalEmail,
  parseTechnicalEmails,
} from "@/features/notices/domain/technical-emails";

describe("parseTechnicalEmails / isTechnicalEmail (E05-REQ-29, E05-REQ-30)", () => {
  it("parses comma-separated inboxes case-insensitively with trim", () => {
    const set = parseTechnicalEmails(" backup@example.com , ops@example.com ");
    expect(set.has("backup@example.com")).toBe(true);
    expect(set.has("ops@example.com")).toBe(true);
    expect(set.size).toBe(2);
  });

  it("matches technical inbox with trimmed mixed-case address", () => {
    const technical = parseTechnicalEmails("backup@example.com");
    expect(isTechnicalEmail(" BACKUP@example.com ", technical)).toBe(true);
    expect(isTechnicalEmail("trainer@example.com", technical)).toBe(false);
  });
});