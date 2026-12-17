import {
  ADMIN_COUNT_DRAFT,
  ADMIN_COUNT_MISSING,
  ADMIN_COUNT_SUBMITTED,
  ADMIN_EMPTY_MONTH_DATA,
  ADMIN_OVERVIEW_TITLE,
} from "@/features/admin/domain/admin-messages";
import type { AdminOverviewCounts } from "@/features/admin/server/load-admin-overview";
import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_SURFACE_CLASS,
  TRAINER_HUB_MAIN_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

type Props = {
  selectedMonth: string;
  counts: AdminOverviewCounts;
  totalTrainers: number;
};

const countCards = [
  { label: ADMIN_COUNT_DRAFT, key: "szkic" },
  { label: ADMIN_COUNT_SUBMITTED, key: "zlozony" },
  { label: ADMIN_COUNT_MISSING, key: "brak" },
] as const;

export function AdminOverviewPanel({
  selectedMonth,
  counts,
  totalTrainers,
}: Props) {
  const hasData = totalTrainers > 0;

  return (
    <div className={cx(TRAINER_HUB_MAIN_CLASS, "flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <header className="space-y-1">
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>{ADMIN_OVERVIEW_TITLE}</h1>
        <p className={TRAINER_HUB_BODY_TEXT_CLASS}>
          Raporty trenerów w wybranym miesiącu.
        </p>
      </header>

      {!hasData ? (
        <p role="status" className={TRAINER_HUB_MUTED_TEXT_CLASS}>
          {ADMIN_EMPTY_MONTH_DATA}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-3">
          {countCards.map((card) => (
            <li
              key={card.key}
              className={cx(TRAINER_HUB_CARD_SURFACE_CLASS, TRAINER_HUB_CARD_PADDING_CLASS)}
            >
              <p className={TRAINER_HUB_MUTED_TEXT_CLASS}>{card.label}</p>
              <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-primary">
                {counts[card.key]}
              </p>
            </li>
          ))}
        </ul>
      )}

    </div>
  );
}
