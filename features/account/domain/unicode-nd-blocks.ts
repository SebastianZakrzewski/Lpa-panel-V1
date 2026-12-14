/**
 * Unicode decimal-digit (general category Nd) zero code points for fold_decimal_digits_to_ascii.
 * Generated list — regenerate with `node scripts/generate-unicode-nd-zeros.mjs`.
 */
export {
  UNICODE_ND_ZERO_CODE_POINTS as UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS,
} from "./unicode-nd-zeros.generated";

import { UNICODE_ND_ZERO_CODE_POINTS } from "./unicode-nd-zeros.generated";

/** Same block count as SQL `nd_zeros` in migration 20251214170000_e01_nd_fold_complete.sql. */
export const UNICODE_ND_BLOCK_COUNT = UNICODE_ND_ZERO_CODE_POINTS.length;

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