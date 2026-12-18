import { getImageProps } from "next/image";

import { cx } from "@/utils/cx";

type TrainerHubResponsiveHeroImageProps = {
  desktopSrc: string;
  mobileSrc: string;
  desktopClassName?: string;
  mobileClassName?: string;
  desktopSizes: string;
  mobileSizes: string;
  /** LCP hero only — otherwise images load lazily. */
  priority?: boolean;
  quality?: number;
};

export function TrainerHubResponsiveHeroImage({
  desktopSrc,
  mobileSrc,
  desktopClassName,
  mobileClassName,
  desktopSizes,
  mobileSizes,
  priority = false,
  quality = 90,
}: TrainerHubResponsiveHeroImageProps) {
  const loadHint = priority
    ? ({ priority: true, fetchPriority: "high" as const })
    : ({ loading: "lazy" as const });

  const { props: desktopImg } = getImageProps({
    src: desktopSrc,
    alt: "",
    fill: true,
    sizes: desktopSizes,
    quality,
    ...loadHint,
  });

  const sharedArt = desktopSrc === mobileSrc;

  if (sharedArt) {
    return (
      <img
        {...desktopImg}
        alt=""
        className={cx("absolute inset-0 size-full", desktopClassName)}
      />
    );
  }

  const { props: mobileImg } = getImageProps({
    src: mobileSrc,
    alt: "",
    fill: true,
    sizes: mobileSizes,
    quality,
    unoptimized: true,
    ...loadHint,
  });

  return (
    <picture className="absolute inset-0 block size-full">
      <source media="(min-width: 768px)" srcSet={desktopImg.srcSet} sizes={desktopSizes} />
      <img {...mobileImg} alt="" className={cx("size-full object-cover", mobileClassName)} />
    </picture>
  );
}