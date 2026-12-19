import {
  mapOrganizerToModel,
  MODEL_SELECT_LABELS,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";

export type SettlementLineInput = {
  id: string;
  facilityLabel: string;
  deliveryStart: string | null;
  deliveryEnd: string | null;
  billingModel: WorkshopModelKey;
  basis: string;
  direction: string;
  quantity: number;
  rateGrosz: number;
  amountGrosz: number;
  status: string;
};

export type SettlementBillingModelFilter = WorkshopModelKey | "all";

export function parseSettlementBillingModelFilter(
  value: string | null | undefined,
): SettlementBillingModelFilter {
  if (value === "kf" || value === "own_paid" || value === "own_unpaid") {
    return value;
  }
  return "all";
}

export function filterSettlementLinesByBillingModel(
  lines: readonly SettlementLineInput[],
  filter: SettlementBillingModelFilter,
): SettlementLineInput[] {
  if (filter === "all") {
    return [...lines];
  }
  return lines.filter((line) => line.billingModel === filter);
}

export type SettlementAmountPair = {
  accruedGrosz: number;
  pendingGrosz: number;
};

export type SettlementLineView = {
  id: string;
  facilityLabel: string;
  terminLabel: string;
  billingModelLabel: string;
  basisLabel: string;
  quantityRateLabel: string;
  directionLabel: string;
  amountLabel: string;
  statusLabel: string;
  statusTone: "accent" | "neutral";
};

export type SettlementLedger = {
  payFoundation: SettlementAmountPair;
  payTrainer: SettlementAmountPair;
  lines: SettlementLineView[];
};

const ACCRUED_STATUSES = new Set(["approved", "settled"]);
const PENDING_STATUSES = new Set(["eligible", "review"]);

const BASIS_LABELS: Record<string, string> = {
  hour: "Godziny",
  child: "Dzieci",
};

const DIRECTION_LABELS: Record<string, string> = {
  trainer_pays_foundation: "Płacę Fundacji",
  foundation_pays_trainer: "Fundacja płaci mi",
};

const STATUS_LABELS: Record<string, string> = {
  eligible: "Wysłana",
  review: "W weryfikacji",
  approved: "Zatwierdzona",
  returned: "Zwrócona",
  previously_settled: "Rozliczone wcześniej",
  settled: "Rozliczona",
};

const POLISH_MONTHS_GENITIVE = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
] as const;

/** Stable „1 000,00 zł” — Node ICU on Windows omits the thousands group. */
export function formatSettlementPln(amountGrosz: number): string {
  const sign = amountGrosz < 0 ? "−" : "";
  const abs = Math.abs(Math.trunc(amountGrosz));
  const zloty = Math.floor(abs / 100);
  const grosz = String(abs % 100).padStart(2, "0");
  const grouped = String(zloty).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${sign}${grouped},${grosz}\u00a0zł`;
}

function utcDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!match) {
    return null;
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

function monthYear(date: Date): string {
  return `${POLISH_MONTHS_GENITIVE[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** „12–14 listopada 2026” when both days share a month. */
export function formatSettlementTermin(
  startIso: string | null,
  endIso: string | null,
): string {
  const start = startIso ? utcDate(startIso) : null;
  const end = endIso ? utcDate(endIso) : null;
  if (!start && !end) {
    return "—";
  }
  const first = start ?? end!;
  const last = end ?? start!;
  const sameMonth =
    first.getUTCFullYear() === last.getUTCFullYear() &&
    first.getUTCMonth() === last.getUTCMonth();
  if (sameMonth) {
    if (first.getUTCDate() === last.getUTCDate()) {
      return `${first.getUTCDate()} ${monthYear(first)}`;
    }
    return `${first.getUTCDate()}–${last.getUTCDate()} ${monthYear(first)}`;
  }
  return `${first.getUTCDate()} ${monthYear(first)} – ${last.getUTCDate()} ${monthYear(last)}`;
}

function countsTowardSums(line: SettlementLineInput): "accrued" | "pending" | null {
  if (line.billingModel === "own_unpaid" || line.amountGrosz === 0) {
    return null;
  }
  if (ACCRUED_STATUSES.has(line.status)) {
    return "accrued";
  }
  if (PENDING_STATUSES.has(line.status)) {
    return "pending";
  }
  return null;
}

function emptyPair(): SettlementAmountPair {
  return { accruedGrosz: 0, pendingGrosz: 0 };
}

function toLineView(line: SettlementLineInput): SettlementLineView {
  const quantityRateLabel =
    line.billingModel === "own_unpaid"
      ? "—"
      : `${line.quantity} × ${formatSettlementPln(line.rateGrosz)}`;

  return {
    id: line.id,
    facilityLabel: line.facilityLabel.trim() === "" ? "—" : line.facilityLabel,
    terminLabel: formatSettlementTermin(line.deliveryStart, line.deliveryEnd),
    billingModelLabel: MODEL_SELECT_LABELS[line.billingModel],
    basisLabel: BASIS_LABELS[line.basis] ?? line.basis,
    quantityRateLabel,
    directionLabel: DIRECTION_LABELS[line.direction] ?? "—",
    amountLabel: formatSettlementPln(line.amountGrosz),
    statusLabel: STATUS_LABELS[line.status] ?? line.status,
    statusTone: line.status === "eligible" ? "accent" : "neutral",
  };
}

export function buildSettlementLedger(
  lines: readonly SettlementLineInput[],
  displayLines: readonly SettlementLineInput[] = lines,
): SettlementLedger {
  const payFoundation = emptyPair();
  const payTrainer = emptyPair();

  for (const line of lines) {
    const bucket = countsTowardSums(line);
    if (!bucket) {
      continue;
    }
    const target =
      line.direction === "trainer_pays_foundation"
        ? payFoundation
        : line.direction === "foundation_pays_trainer"
          ? payTrainer
          : null;
    if (!target) {
      continue;
    }
    target[bucket === "accrued" ? "accruedGrosz" : "pendingGrosz"] += line.amountGrosz;
  }

  return {
    payFoundation,
    payTrainer,
    lines: displayLines.map(toLineView),
  };
}
