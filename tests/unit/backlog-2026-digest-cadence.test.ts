import { describe, expect, it } from "vitest";

import {
  BACKLOG_2026_DIGEST_CADENCE_ANCHOR,
  buildBacklog2026DigestDedupeKey,
  formatWarsawCivilDateIso,
  isBacklog2026DigestSendDay,
  shouldAttemptBacklog2026DigestSend,
} from "@/features/notices/domain/backlog-2026-digest-cadence";
import { warsawCalendarDate, warsawInstant } from "@/lib/dates/warsaw";

describe("backlog 2026 digest cadence", () => {
  it("anchors on 2027-01-01 and every third Warsaw civil day", () => {
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 1, 1, 12))).toBe(true);
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 1, 4, 8))).toBe(true);
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 1, 7, 8))).toBe(true);
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 1, 10, 8))).toBe(true);
  });

  it("skips non-send days and dates before anchor", () => {
    expect(isBacklog2026DigestSendDay(warsawInstant(2026, 12, 31, 12))).toBe(false);
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 1, 2, 12))).toBe(false);
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 1, 3, 12))).toBe(false);
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 1, 5, 12))).toBe(false);
  });

  it("uses Warsaw civil date across DST boundary (spring 2027)", () => {
    const beforeDst = warsawInstant(2027, 3, 25, 10);
    const onSendDay = warsawInstant(2027, 3, 26, 10);
    expect(formatWarsawCivilDateIso(beforeDst)).toBe("2027-03-25");
    expect(formatWarsawCivilDateIso(onSendDay)).toBe("2027-03-26");
    expect(warsawCalendarDate(onSendDay).toString()).toBe("2027-03-26");
    expect(isBacklog2026DigestSendDay(onSendDay)).toBe(true);
    expect(isBacklog2026DigestSendDay(warsawInstant(2027, 3, 27, 10))).toBe(false);
  });

  it("builds dedupe key with Warsaw send date", () => {
    const iso = formatWarsawCivilDateIso(warsawInstant(2027, 1, 4, 9));
    expect(buildBacklog2026DigestDedupeKey("trainer-1", iso)).toBe(
      "backlog_2026_digest:trainer-1:2027-01-04",
    );
  });

  it("gates send attempts at 08:00 Warsaw with same-day retry", () => {
    const early = warsawInstant(2027, 1, 1, 7, 59);
    const onTime = warsawInstant(2027, 1, 1, 8, 0);
    const key = buildBacklog2026DigestDedupeKey("t1", "2027-01-01");
    expect(shouldAttemptBacklog2026DigestSend(early, new Set(), key)).toBe(false);
    expect(shouldAttemptBacklog2026DigestSend(onTime, new Set(), key)).toBe(true);
    expect(shouldAttemptBacklog2026DigestSend(early, new Set([key]), key)).toBe(false);
    expect(shouldAttemptBacklog2026DigestSend(onTime, new Set([key]), key)).toBe(true);
  });

  it("documents anchor constant", () => {
    expect(BACKLOG_2026_DIGEST_CADENCE_ANCHOR.toString()).toBe("2027-01-01");
  });
});