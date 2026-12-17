import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { foldDecimalDigitsToAscii } from "@/features/account/domain/fold-decimal-digits";
import { UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS } from "@/features/account/domain/unicode-nd-blocks";
import { enumerateUnicodeNdZeroCodePoints } from "../../scripts/generate-unicode-nd-zeros.mjs";

const NON_DIGIT_FIXTURES = [
  { cp: 0x112e0, label: "Khudawadi vowel sign U+112E0" },
  { cp: 0x11fc0, label: "Tamil fraction U+11FC0" },
] as const;

function runtimeNdZeros(): number[] {
  return enumerateUnicodeNdZeroCodePoints();
}

function parseZerosFromMigration(): number[] {
  const migrationPath = path.join(
    process.cwd(),
    "supabase/migrations/20251214170000_e01_nd_fold_complete.sql",
  );
  const sql = fs.readFileSync(migrationPath, "utf8");
  const arrayBody = sql.match(/FOREACH zero_cp IN ARRAY ARRAY\[([\s\S]*?)\]::int\[\]/);
  expect(arrayBody).toBeTruthy();
  const numbers = arrayBody![1]!.match(/\d+/g);
  expect(numbers).toBeTruthy();
  return numbers!.map((n) => Number(n));
}

function allNdCodePoints(): number[] {
  const nd: number[] = [];
  for (let cp = 0; cp <= 0x10ffff; cp += 1) {
    if (/\p{Nd}/u.test(String.fromCodePoint(cp))) {
      nd.push(cp);
    }
  }
  return nd;
}

describe("generated Unicode Nd zero list", () => {
  it("matches runtime \\p{Nd} enumeration (exact, no hand-maintained length)", () => {
    const expected = runtimeNdZeros();
    expect([...UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS]).toEqual(expected);
    expect(UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS).toHaveLength(expected.length);
  });

  it("matches the Nd zero ARRAY embedded in migration 20251214170000", () => {
    expect([...UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS]).toEqual(parseZerosFromMigration());
  });

  it("folds every Nd digit in each block to the matching ASCII digit", () => {
    const nd = allNdCodePoints();
    for (const zero of UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS) {
      for (let digit = 0; digit <= 9; digit += 1) {
        const cp = zero + digit;
        expect(nd.includes(cp)).toBe(true);
        const ascii = String(digit);
        const input = String.fromCodePoint(cp);
        expect(foldDecimalDigitsToAscii(input)).toBe(ascii);
      }
    }
  });

  it("covers every \\p{Nd} code point with ASCII or a committed zero + digit (independent scan)", () => {
    const zeros = [...UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS];

    for (let cp = 0; cp <= 0x10ffff; cp += 1) {
      if (!/\p{Nd}/u.test(String.fromCodePoint(cp))) {
        continue;
      }
      const isAscii = cp >= 0x30 && cp <= 0x39;
      const inCommittedBlock = zeros.some((zero) => {
        const digit = cp - zero;
        return digit >= 0 && digit <= 9;
      });
      expect(
        isAscii || inCommittedBlock,
        `Nd U+${cp.toString(16).toUpperCase()} must be ASCII or zero+d in committed list`,
      ).toBe(true);
    }
  });

  it("commits only valid 10-digit Nd runs (every zero + 0..9 is \\p{Nd})", () => {
    for (const zero of UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS) {
      for (let digit = 0; digit <= 9; digit += 1) {
        const cp = zero + digit;
        expect(
          /\p{Nd}/u.test(String.fromCodePoint(cp)),
          `U+${cp.toString(16).toUpperCase()} (zero ${zero} + ${digit}) must be Nd`,
        ).toBe(true);
      }
    }
  });

  it("does not treat non-digit code points U+112E0 and U+11FC0 as decimal digits", () => {
    for (const { cp, label } of NON_DIGIT_FIXTURES) {
      expect(/\p{Nd}/u.test(String.fromCodePoint(cp))).toBe(false);
      expect(UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS.includes(cp)).toBe(false);
      const ch = String.fromCodePoint(cp);
      expect(foldDecimalDigitsToAscii(`x${ch}y`)).toBe(`x${ch}y`);
      expect(label).toBeTruthy();
    }
  });
});