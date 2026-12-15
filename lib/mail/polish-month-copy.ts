import { parseMonthStart } from "@/lib/dates/warsaw";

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

export function formatDeadlineDayGenitive(nowMonthIso: string, deadlineDay: number): string {
  const { month } = parseMonthStart(nowMonthIso);
  const name = MONTH_GENITIVE[month] ?? String(month);
  return `${deadlineDay} ${name}`;
}