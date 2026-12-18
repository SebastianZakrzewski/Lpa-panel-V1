"use client";

import type { ReactNode } from "react";

import {
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_HERO_RADIUS_CLASS,
  TRAINER_HUB_HERO_TAGLINE_CLASS,
  TRAINER_HUB_HERO_TITLE_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { TrainerHubResponsiveHeroImage } from "@/features/report/components/trainer-hub-responsive-hero-image";
import { cx } from "@/utils/cx";

const hubPromoArtDesktopDefaultSrc = "/images/warsztaty/warsztaty.webp";
const hubPromoArtMobileDefaultSrc = "/images/warsztaty/warsztaty-mobile.webp";
const hubPromoBannerAspectClassName = "md:aspect-[10/3]";
const hubPromoBannerCompactClassName = "md:h-[300px] md:max-h-[320px]";
const hubPromoMobileArtFrameCompactClassName =
  "relative aspect-[3/2] max-h-[260px] w-full overflow-hidden sm:max-h-[300px]";
const hubPromoArtObjectDesktopDefaultClassName = "object-cover object-[46%_40%]";
const hubPromoMobileArtFrameClassName =
  "relative aspect-[4/3] w-full overflow-hidden sm:aspect-[3/2]";
const hubPromoArtObjectMobileDefaultClassName =
  "object-cover object-[54%_68%] sm:object-[52%_64%]";
const hubPromoDesktopSizes =
  "(min-width: 1600px) 1600px, (min-width: 768px) calc(100vw - 16rem), 100vw";
const hubPromoMobileSizes = "100vw";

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
  size?: "default" | "compact";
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
  size = "default",
}: TrainerHubPromoBannerProps) {
  const isCompact = size === "compact";

  return (
    <section
      aria-labelledby={headingId}
      className={cx(
        "relative w-full overflow-hidden",
        TRAINER_HUB_HERO_RADIUS_CLASS,
        hubPromoBannerAspectClassName,
        isCompact && hubPromoBannerCompactClassName,
      )}
    >
      <TrainerHubResponsiveHeroImage
        desktopSrc={desktopArtSrc}
        mobileSrc={mobileArtSrc}
        desktopClassName={desktopArtObjectClassName}
        mobileClassName={mobileArtObjectClassName}
        desktopSizes={hubPromoDesktopSizes}
        mobileSizes={hubPromoMobileSizes}
        priority
      />

      <div className="relative flex flex-col md:grid md:h-full md:grid-cols-2">
        <div
          className={cx(
            "shrink-0 md:hidden",
            isCompact ? hubPromoMobileArtFrameCompactClassName : hubPromoMobileArtFrameClassName,
          )}
          aria-hidden
        />

        <div
          className={cx(
            "flex flex-col justify-center",
            isCompact ? "gap-2 p-4 sm:gap-3 sm:p-5" : cx("gap-3 sm:gap-4", TRAINER_HUB_CARD_PADDING_CLASS),
            "bg-[#2A5470] md:bg-transparent",
            "md:bg-linear-to-r md:from-[#23465F]/95 md:via-[#2A5470]/82 md:to-transparent",
          )}
        >
          <div className="min-w-0">
            <h1 id={headingId} className={cx(TRAINER_HUB_HERO_TITLE_CLASS, "text-white")}>
              {title}
            </h1>
            <p className={cx("mt-1 max-w-md font-medium text-white/90", TRAINER_HUB_HERO_TAGLINE_CLASS)}>
              {tagline}
            </p>
          </div>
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