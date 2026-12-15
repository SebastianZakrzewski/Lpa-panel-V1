/** E2E labels aligned with `formatPolishMonthTitle` (SCR month list links). */
export function polishMonthLinkLabel(monthQuery: string): string {
  const [year, month] = monthQuery.split("-").map(Number);
  const names = [
    "Styczeń",
    "Luty",
    "Marzec",
    "Kwiecień",
    "Maj",
    "Czerwiec",
    "Lipiec",
    "Sierpień",
    "Wrzesień",
    "Październik",
    "Listopad",
    "Grudzień",
  ] as const;
  const name = names[(month ?? 1) - 1] ?? String(month);
  return `${name} ${year}`;
}