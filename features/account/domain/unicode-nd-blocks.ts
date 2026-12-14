/**
 * Unicode decimal-digit (general category Nd) zero code points.
 * Keep in sync with `lpa.fold_decimal_digits_to_ascii` (migration after 20251214150000).
 */
export const UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS: readonly number[] = [
  0x0660, 0x06f0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6,
  0x0d66, 0x0de6, 0x0e50, 0x0ed0, 0x0f20, 0x1040, 0x1090, 0x17e0, 0x1810, 0x1946,
  0x19d0, 0x1a80, 0x1a90, 0x1b50, 0x1bb0, 0x1c40, 0x1c50, 0xa620, 0xa8d0, 0xa900,
  0xa9d0, 0xaa50, 0xabf0, 0xff10, 0x104a0, 0x11066, 0x11136, 0x112e0, 0x11450,
  0x114d0, 0x11650, 0x116c0, 0x11730, 0x118e0, 0x11950, 0x11c50, 0x11d50, 0x11fc0,
  0x16a60, 0x16ac0, 0x16b50,
] as const;

/** Same block count as SQL `nd_zeros` in the latest fold migration. */
export const UNICODE_ND_BLOCK_COUNT = UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS.length;

export function asciiDigitStringToNdBlock(asciiDigits: string, zeroCodePoint: number): string {
  let out = "";
  for (let i = 0; i < asciiDigits.length; ) {
    const cp = asciiDigits.codePointAt(i)!;
    if (cp >= 0x30 && cp <= 0x39) {
      out += String.fromCodePoint(zeroCodePoint + (cp - 0x30));
      i += 1;
      continue;
    }
    out += String.fromCodePoint(cp);
    i += cp > 0xffff ? 2 : 1;
  }
  return out;
}