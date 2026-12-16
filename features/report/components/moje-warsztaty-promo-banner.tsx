"use client";

import { Button } from "@/components/base/buttons/button";
import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import { buildMonthEditorHref } from "@/features/report/domain/moje-warsztaty-routing";
import {
  ADD_WORKSHOP_LABEL,
  MOJE_WARSZTATY_PAGE_TITLE,
  NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER,
  TRAINER_HUB_PROMO_TAGLINE,
} from "@/features/report/domain/report-messages";
import { TRAINER_HUB_BODY_TEXT_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

const promoCtaClassName = cx(
  focusRingClassName,
  "min-h-11 w-full rounded-xl border-0 bg-white px-5 text-sm font-semibold text-[#1B2D4A] shadow-sm sm:w-fit",
  "hover:bg-white/92 hover:text-[#152438]",
  "disabled:cursor-not-allowed disabled:opacity-40",
);

type Props = {
  openMonths: readonly string[];
};

export function MojeWarsztatyPromoBanner({ openMonths }: Props) {
  const defaultOpen = openMonths[0] ?? null;
  const addLabel = `+ ${ADD_WORKSHOP_LABEL}`;

  return (
    <TrainerHubPromoBanner
      headingId="moje-warsztaty-promo-heading"
      title={MOJE_WARSZTATY_PAGE_TITLE}
      tagline={TRAINER_HUB_PROMO_TAGLINE}
      data-testid="moje-warsztaty-add-workshop-promo"
      actions={
        openMonths.length === 0 || !defaultOpen ? (
          <>
            <Button
              isDisabled
              aria-disabled="true"
              className={promoCtaClassName}
              data-testid="moje-warsztaty-add-workshop-promo"
            >
              {addLabel}
            </Button>
            <p className={cx("max-w-sm text-white/80", TRAINER_HUB_BODY_TEXT_CLASS)}>
              {NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER}
            </p>
          </>
        ) : (
          <Button
            href={buildMonthEditorHref(defaultOpen.slice(0, 7), {
              newWorkshop: true,
              returnTo: "months",
            })}
            className={promoCtaClassName}
            data-testid="moje-warsztaty-add-workshop-promo"
          >
            {addLabel}
          </Button>
        )
      }
    />
  );
}