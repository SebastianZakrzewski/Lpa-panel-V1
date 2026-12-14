const FULLWIDTH_ZERO = 0xff10;

/** Fold Unicode decimal digits (e.g. fullwidth) to ASCII 0-9 before digit-only scans (INV-1). */
export function foldDecimalDigitsToAscii(value: string): string {
  let folded = value;
  for (let digit = 0; digit <= 9; digit += 1) {
    const fullwidth = String.fromCodePoint(FULLWIDTH_ZERO + digit);
    folded = folded.replaceAll(fullwidth, String(digit));
  }
  folded = folded.replace(/\p{Decimal_Number}/gu, (ch) => {
    const parsed = Number.parseInt(ch, 10);
    return Number.isFinite(parsed) ? String(parsed) : "";
  });
  return folded;
}