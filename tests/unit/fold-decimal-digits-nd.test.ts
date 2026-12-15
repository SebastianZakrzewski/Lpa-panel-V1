import { describe, expect, it } from "vitest";

import { foldDecimalDigitsToAscii } from "@/features/account/domain/fold-decimal-digits";
import {
  UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS,
  asciiDigitStringToNdBlock,
} from "@/features/account/domain/unicode-nd-blocks";
import { enumerateUnicodeNdZeroCodePoints } from "../../scripts/generate-unicode-nd-zeros.mjs";
import {
  containsPeselLikeDigitSequence,
  peselCheckDigit,
} from "@/features/account/domain/pesel-digit-sequence";

const SAMPLE_ASCII_BODY = "4405140135";

function samplePeselAscii(): string {
  return `${SAMPLE_ASCII_BODY}${peselCheckDigit(SAMPLE_ASCII_BODY)}`;
}

describe("Unicode Nd fold parity", () => {
  it("uses the generated Nd zero list length", () => {
    expect(UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS.length).toBe(
      enumerateUnicodeNdZeroCodePoints().length,
    );
  });

  it("leaves non-digit text unchanged apart from folding", () => {
    expect(foldDecimalDigitsToAscii("Przykład bez cyfr")).toBe("Przykład bez cyfr");
  });
});

describe("PESEL scan with non-Latin decimal digits", () => {
  const scripts = [
    { name: "Arabic-Indic", zero: 0x0660 },
    { name: "extended Arabic-Indic", zero: 0x06f0 },
    { name: "Devanagari", zero: 0x0966 },
  ] as const;

  for (const { name, zero } of scripts) {
    it(`rejects a check-digit window written in ${name}`, () => {
      const peselNd = asciiDigitStringToNdBlock(samplePeselAscii(), zero);
      expect(containsPeselLikeDigitSequence(peselNd)).toBe(true);
    });
  }

  it("rejects a mixed-script check-digit window", () => {
    const ascii = samplePeselAscii();
    const mixed =
      asciiDigitStringToNdBlock(ascii.slice(0, 6), 0x0660) +
      asciiDigitStringToNdBlock(ascii.slice(6), 0x0966);
    expect(containsPeselLikeDigitSequence(mixed)).toBe(true);
  });
});