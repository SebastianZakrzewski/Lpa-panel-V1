"use client";

import type { ReactNode } from "react";
import Image from "next/image";

import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_HERO_RADIUS_CLASS,
  TRAINER_HUB_HERO_TITLE_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

const hubPromoArtDesktopDefaultSrc = "/images/warsztaty/warsztaty.png";
const hubPromoArtMobileDefaultSrc = "/images/warsztaty/warsztaty-mobile.png";
const hubPromoBannerAspectClassName = "md:aspect-[10/3]";
const hubPromoArtObjectDesktopDefaultClassName = "object-cover object-[46%_40%]";
const hubPromoMobileArtFrameClassName =
  "relative aspect-[4/3] w-full overflow-hidden sm:aspect-[3/2]";
const hubPromoArtObjectMobileDefaultClassName =
  "object-cover object-[54%_68%] sm:object-[52%_64%]";

export type TrainerHubPromoBannerProps = {
  headingId: string;
  title: string;
  tagline: string;
  actions?: ReactNode;
  /** Desktop hero art (2172×724 assets); defaults to warsztaty panorama */
  desktopArtSrc?: string;
  desktopArtObjectClassName?: string;
  /** Mobile hero strip art; defaults to warsztaty portrait mobile */
  mobileArtSrc?: string;
  mobileArtObjectClassName?: string;
  /** For stable e2e hooks when actions are present */
  "data-testid"?: string;
};

export function TrainerHubPromoBanner({
  headingId,
  title,
  tagline,
  actions,
  desktopArtSrc = hubPromoArtDesktopDefaultSrc,
  desktopArtObjectClassName = hubPromoArtObjectDesktopDefaultClassName,
  mobileArtSrc = hubPromoArtMobileDefaultSrc,
  mobileArtObjectClassName = hubPromoArtObjectMobileDefaultClassName,
  "data-testid": dataTestId,
}: TrainerHubPromoBannerProps) {
  return (
    <section
      aria-labelledby={headingId}
      className={cx(
        "relative w-full overflow-hidden border border-secondary shadow-xs",
        TRAINER_HUB_HERO_RADIUS_CLASS,
        hubPromoBannerAspectClassName,
      )}
    >
      <Image
        src={desktopArtSrc}
        alt=""
        fill
        priority
        quality={90}
        sizes="(min-width: 1600px) 1600px, (min-width: 768px) calc(100vw - 16rem), 100vw"
        className={cx("hidden md:block", desktopArtObjectClassName)}
      />
      <div className="relative flex flex-col md:grid md:h-full md:grid-cols-2">
        <div className={cx("shrink-0 md:hidden", hubPromoMobileArtFrameClassName)} aria-hidden>
          <Image
            src={mobileArtSrc}
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className={mobileArtObjectClassName}
          />
        </div>

        <div
          className={cx(
            "flex flex-col justify-center gap-3 sm:gap-4",
            TRAINER_HUB_CARD_PADDING_CLASS,
            "bg-[#2A5470] md:bg-transparent",
            "md:bg-linear-to-r md:from-[#23465F]/95 md:via-[#2A5470]/82 md:to-transparent",
          )}
        >
          <h1 id={headingId} className={cx(TRAINER_HUB_HERO_TITLE_CLASS, "text-white")}>
            {title}
          </h1>
          <p className={cx("max-w-md font-medium text-white/90", TRAINER_HUB_BODY_TEXT_CLASS)}>
            {tagline}
          </p>
          {actions ? (
            <div
              className="flex w-full flex-col items-stretch gap-2 sm:items-start"
              data-testid={dataTestId}
            >
              {actions}
            </div>
          ) : null}
        </div>

        <div className="hidden min-h-0 md:block" aria-hidden />
      </div>
    </section>
  );
}