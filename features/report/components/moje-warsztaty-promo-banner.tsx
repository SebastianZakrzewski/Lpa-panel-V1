"use client";

import Image from "next/image";

import { Button } from "@/components/base/buttons/button";
import { buildMonthEditorHref } from "@/features/report/domain/moje-warsztaty-routing";
import {
  ADD_WORKSHOP_LABEL,
  MOJE_WARSZTATY_PAGE_TITLE,
  MOJE_WARSZTATY_PROMO_TAGLINE,
  NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER,
} from "@/features/report/domain/report-messages";
import {
  MOJE_WARSZTATY_BODY_TEXT_CLASS,
  MOJE_WARSZTATY_CARD_PADDING_CLASS,
  MOJE_WARSZTATY_HERO_RADIUS_CLASS,
  MOJE_WARSZTATY_HERO_TITLE_CLASS,
} from "@/features/report/components/moje-warsztaty-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

const warsztatyArtDesktopSrc = "/images/warsztaty/warsztaty.png";
const warsztatyArtMobileSrc = "/images/warsztaty/warsztaty-mobile.png";
const warsztatyBannerAspectClassName = "md:aspect-[10/3]";
const warsztatyArtObjectDesktopClassName = "object-cover object-[46%_40%]";
/** Mobile art (941×1672): 4:3 / 3:2 frame; cover fill with anchor favoring hikers + arch (bottom). */
const warsztatyMobileArtFrameClassName = "relative aspect-[4/3] w-full overflow-hidden sm:aspect-[3/2]";
const warsztatyArtObjectMobileClassName =
  "object-cover object-[54%_68%] sm:object-[52%_64%]";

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
    <section
      aria-labelledby="moje-warsztaty-promo-heading"
      className={cx(
        "relative w-full overflow-hidden border border-secondary shadow-xs",
        MOJE_WARSZTATY_HERO_RADIUS_CLASS,
        warsztatyBannerAspectClassName,
      )}
    >
      <Image
        src={warsztatyArtDesktopSrc}
        alt=""
        fill
        priority
        quality={90}
        sizes="(min-width: 1600px) 1600px, (min-width: 768px) calc(100vw - 16rem), 100vw"
        className={cx("hidden md:block", warsztatyArtObjectDesktopClassName)}
      />
      <div className="relative flex flex-col md:grid md:h-full md:grid-cols-2">
        <div className={cx("shrink-0 md:hidden", warsztatyMobileArtFrameClassName)} aria-hidden>
          <Image
            src={warsztatyArtMobileSrc}
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className={warsztatyArtObjectMobileClassName}
          />
        </div>

        <div
          className={cx(
            "flex flex-col justify-center gap-3 sm:gap-4",
            MOJE_WARSZTATY_CARD_PADDING_CLASS,
            "bg-[#2A5470] md:bg-transparent",
            "md:bg-linear-to-r md:from-[#23465F]/95 md:via-[#2A5470]/82 md:to-transparent",
          )}
        >
          <h1
            id="moje-warsztaty-promo-heading"
            className={cx(MOJE_WARSZTATY_HERO_TITLE_CLASS, "text-white")}
          >
            {MOJE_WARSZTATY_PAGE_TITLE}
          </h1>
          <p className={cx("max-w-md font-medium text-white/90", MOJE_WARSZTATY_BODY_TEXT_CLASS)}>
            {MOJE_WARSZTATY_PROMO_TAGLINE}
          </p>
          <div className="flex w-full flex-col items-stretch gap-2 sm:items-start">
            {openMonths.length === 0 || !defaultOpen ? (
              <>
                <Button
                  isDisabled
                  aria-disabled="true"
                  className={promoCtaClassName}
                  data-testid="moje-warsztaty-add-workshop-promo"
                >
                  {addLabel}
                </Button>
                <p className={cx("max-w-sm text-white/80", MOJE_WARSZTATY_BODY_TEXT_CLASS)}>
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
            )}
          </div>
        </div>

        <div className="hidden min-h-0 md:block" aria-hidden />
      </div>
    </section>
  );
}