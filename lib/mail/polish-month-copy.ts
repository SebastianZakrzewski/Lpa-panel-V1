import { parseMonthStart, WARSAW_TIME_ZONE } from "@/lib/dates/warsaw";

/** Genitive / label forms used in MSG-01 and MSG-02 (UX epic EXPERIENCE.md). */
const MONTH_ZA: Record<number, string> = {
  1: "styczeń",
  2: "luty",
  3: "marzec",
  4: "kwiecień",
  5: "maj",
  6: "czerwiec",
  7: "lipiec",
  8: "sierpień",
  9: "wrzesień",
  10: "październik",
  11: "listopad",
  12: "grudzień",
};

const MONTH_GENITIVE: Record<number, string> = {
  1: "stycznia",
  2: "lutego",
  3: "marca",
  4: "kwietnia",
  5: "maja",
  6: "czerwca",
  7: "lipca",
  8: "sierpnia",
  9: "września",
  10: "października",
  11: "listopada",
  12: "grudnia",
};

export function formatMonthZa(monthIso: string): string {
  const { month } = parseMonthStart(monthIso);
  return MONTH_ZA[month] ?? String(month);
}

const MONTH_TITLE: Record<number, string> = {
  1: "Styczeń",
  2: "Luty",
  3: "Marzec",
  4: "Kwiecień",
  5: "Maj",
  6: "Czerwiec",
  7: "Lipiec",
  8: "Sierpień",
  9: "Wrzesień",
  10: "Październik",
  11: "Listopad",
  12: "Grudzień",
};

/** Display title e.g. Kwiecień 2026 (SCR month labels). */
export function formatPolishMonthTitle(monthIso: string): string {
  const date = parseMonthStart(monthIso);
  const name = MONTH_TITLE[date.month] ?? String(date.month);
  return `${name} ${date.year}`;
}

/** Genitive month + year e.g. kwiecień 2026 (admin registration column). */
export function formatPolishMonthGenitiveYear(monthIso: string): string {
  const date = parseMonthStart(monthIso);
  const name = MONTH_GENITIVE[date.month] ?? String(date.month);
  return `${name} ${date.year}`;
}

export function formatDeadlineDayGenitive(nowMonthIso: string, deadlineDay: number): string {
  const { month } = parseMonthStart(nowMonthIso);
  const name = MONTH_GENITIVE[month] ?? String(month);
  return `${deadlineDay} ${name}`;
}

/** M8 admin summary footer line — Warsaw civil date/time without leading zero on day/hour. */
export function formatWarsawAdminSummaryAsOf(instant: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: WARSAW_TIME_ZONE,
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(instant);

  const lookup = (type: Intl.DateTimeFormatPartTypes): number => {
    const part = parts.find((entry) => entry.type === type)?.value ?? "0";
    return Number.parseInt(part, 10);
  };

  const day = lookup("day");
  const monthIndex = lookup("month");
  const year = lookup("year");
  const hour = lookup("hour");
  const minute = lookup("minute");
  const monthGen = MONTH_GENITIVE[monthIndex] ?? String(monthIndex);
  const minutePadded = String(minute).padStart(2, "0");

  return `${day} ${monthGen} ${year}, godz. ${hour}:${minutePadded}`;
}

/** M7 submission timestamp — Warsaw civil date/time as dd.MM.yyyy, HH:mm (24h). */
export function formatWarsawSubmittedAt(instant: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: WARSAW_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(instant);

  const lookup = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((entry) => entry.type === type)?.value ?? "00";

  const day = lookup("day");
  const month = lookup("month");
  const year = lookup("year");
  const hour = lookup("hour");
  const minute = lookup("minute");

  return `${day}.${month}.${year}, ${hour}:${minute}`;
}