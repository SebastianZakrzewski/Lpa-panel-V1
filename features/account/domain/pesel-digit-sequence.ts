import { foldDecimalDigitsToAscii } from "./fold-decimal-digits";

const WEIGHTS = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3] as const;

/** PESEL check digit for the first 10 digits (INV-1; no PESEL storage). */
export function peselCheckDigit(firstTenDigits: string): number {
  if (firstTenDigits.length !== 10 || !/^\d+$/.test(firstTenDigits)) {
    throw new Error("peselCheckDigit requires exactly 10 digits");
  }
  let sum = 0;
  for (let i = 0; i < 10; i += 1) {
    sum += Number(firstTenDigits[i]) * WEIGHTS[i]!;
  }
  return (10 - (sum % 10)) % 10;
}

/** True when `value` contains an 11-digit sequence that passes the PESEL check-digit rule. */
export function containsPeselLikeDigitSequence(value: string): boolean {
  const digitsOnly = foldDecimalDigitsToAscii(value).replace(/[^0-9]/g, "");
  if (digitsOnly.length < 11) {
    return false;
  }
  for (let start = 0; start <= digitsOnly.length - 11; start += 1) {
    const chunk = digitsOnly.slice(start, start + 11);
    if (!/^\d{11}$/.test(chunk)) {
      continue;
    }
    const body = chunk.slice(0, 10);
    const last = Number(chunk[10]);
    if (peselCheckDigit(body) === last) {
      return true;
    }
  }
  return false;
}

export const DIGIT_SEQUENCE_FIELD_MESSAGE =
  "To pole nie przyjmuje tego ciągu cyfr." as const;