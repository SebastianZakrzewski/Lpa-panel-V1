import { UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS } from "./unicode-nd-blocks";

function decimalDigitValue(codePoint: number): number | null {
  if (codePoint >= 0x30 && codePoint <= 0x39) {
    return codePoint - 0x30;
  }
  for (const zero of UNICODE_DECIMAL_DIGIT_ZERO_CODE_POINTS) {
    const offset = codePoint - zero;
    if (offset >= 0 && offset <= 9) {
      return offset;
    }
  }
  return null;
}

/** Fold every Unicode Nd digit to ASCII 0-9; other code points are kept unchanged (INV-1). */
export function foldDecimalDigitsToAscii(value: string): string {
  let result = "";
  for (let index = 0; index < value.length; ) {
    const codePoint = value.codePointAt(index)!;
    const digit = decimalDigitValue(codePoint);
    if (digit !== null) {
      result += String(digit);
    } else {
      result += String.fromCodePoint(codePoint);
    }
    index += codePoint > 0xffff ? 2 : 1;
  }
  return result;
}