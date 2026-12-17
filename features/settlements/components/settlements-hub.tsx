import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  TRAINER_HUB_LIST_FRAME_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import {
  formatSettlementPln,
  type SettlementLedger,
  type SettlementLineView,
} from "@/features/settlements/domain/settlement-ledger";
import {
  SETTLEMENTS_COL_AMOUNT,
  SETTLEMENTS_COL_BASIS,
  SETTLEMENTS_COL_DIRECTION,
  SETTLEMENTS_COL_FACILITY,
  SETTLEMENTS_COL_QUANTITY,
  SETTLEMENTS_COL_STATUS,
  SETTLEMENTS_COL_TERMIN,
  SETTLEMENTS_EMPTY_ROW,
  SETTLEMENTS_CARD_FOUNDATION_ACCRUED,
  SETTLEMENTS_CARD_FOUNDATION_PENDING,
  SETTLEMENTS_CARD_TRAINER_ACCRUED,
  SETTLEMENTS_CARD_TRAINER_PENDING,
  SETTLEMENTS_PAGE_TITLE,
  SETTLEMENTS_PROMO_ART_SRC,
  SETTLEMENTS_PROMO_TAGLINE,
  SETTLEMENTS_READ_ERROR,
} from "@/features/settlements/domain/settlement-messages";
import { cx } from "@/utils/cx";

const amountClassName =
  "mt-3 text-[22px] font-semibold leading-none tracking-[-0.03em] text-primary tabular-nums sm:text-[26px]";

function MetricCard({ label, amountGrosz }: { label: string; amountGrosz: number }) {
  return (
    <article className="rounded-xl bg-tertiary px-4 py-4 sm:px-5">
      <h2 className={TRAINER_HUB_MUTED_TEXT_CLASS}>{label}</h2>
      <p className={amountClassName}>{formatSettlementPln(amountGrosz)}</p>
    </article>
  );
}

function StatusPill({ line }: { line: SettlementLineView }) {
  return (
    <span
      className={cx(
        "inline-flex rounded-full px-2 py-0.5 text-[12px] font-medium leading-5 text-primary",
        line.statusTone === "accent" ? "bg-[#F8B322]/25" : "bg-tertiary",
      )}
    >
      {line.statusLabel}
    </span>
  );
}

const headerClassName = cx(
  "px-4 py-3 text-left font-medium text-tertiary",
  TRAINER_HUB_UI_TEXT_CLASS,
);
const cellClassName = cx("px-4 py-3 text-primary", TRAINER_HUB_UI_TEXT_CLASS);

export function SettlementsHub({
  ledger,
  readError = false,
}: {
  ledger: SettlementLedger;
  readError?: boolean;
}) {
  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <TrainerHubPromoBanner
        headingId="settlements-promo-heading"
        title={SETTLEMENTS_PAGE_TITLE}
        tagline={SETTLEMENTS_PROMO_TAGLINE}
        desktopArtSrc={SETTLEMENTS_PROMO_ART_SRC}
        mobileArtSrc={SETTLEMENTS_PROMO_ART_SRC}
        desktopArtObjectClassName="object-cover object-[72%_50%]"
        mobileArtObjectClassName="object-cover object-[70%_50%]"
        size="compact"
      />
      {readError ? (
        <p role="alert" className="text-sm text-error-primary">
          {SETTLEMENTS_READ_ERROR}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard
          label={SETTLEMENTS_CARD_FOUNDATION_ACCRUED}
          amountGrosz={ledger.payFoundation.accruedGrosz}
        />
        <MetricCard
          label={SETTLEMENTS_CARD_FOUNDATION_PENDING}
          amountGrosz={ledger.payFoundation.pendingGrosz}
        />
        <MetricCard
          label={SETTLEMENTS_CARD_TRAINER_ACCRUED}
          amountGrosz={ledger.payTrainer.accruedGrosz}
        />
        <MetricCard
          label={SETTLEMENTS_CARD_TRAINER_PENDING}
          amountGrosz={ledger.payTrainer.pendingGrosz}
        />
      </div>
      <div className={TRAINER_HUB_LIST_FRAME_CLASS}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="border-b border-black/10">
                <th className={headerClassName}>{SETTLEMENTS_COL_FACILITY}</th>
                <th className={headerClassName}>{SETTLEMENTS_COL_TERMIN}</th>
                <th className={headerClassName}>{SETTLEMENTS_COL_BASIS}</th>
                <th className={headerClassName}>{SETTLEMENTS_COL_QUANTITY}</th>
                <th className={headerClassName}>{SETTLEMENTS_COL_DIRECTION}</th>
                <th className={headerClassName}>{SETTLEMENTS_COL_AMOUNT}</th>
                <th className={headerClassName}>{SETTLEMENTS_COL_STATUS}</th>
              </tr>
            </thead>
            <tbody>
              {ledger.lines.length === 0 ? (
                <tr>
                  <td colSpan={7} className={cx(cellClassName, "text-tertiary")}>
                    {SETTLEMENTS_EMPTY_ROW}
                  </td>
                </tr>
              ) : (
                ledger.lines.map((line) => (
                  <tr key={line.id} className="border-b border-black/10 last:border-b-0">
                    <td className={cx(cellClassName, "font-medium")}>{line.facilityLabel}</td>
                    <td className={cellClassName}>{line.terminLabel}</td>
                    <td className={cellClassName}>{line.basisLabel}</td>
                    <td className={cx(cellClassName, "tabular-nums")}>{line.quantityRateLabel}</td>
                    <td className={cellClassName}>{line.directionLabel}</td>
                    <td className={cx(cellClassName, "font-medium tabular-nums")}>{line.amountLabel}</td>
                    <td className={cellClassName}>
                      <StatusPill line={line} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}