import {
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

const skeletonBlockClassName = "animate-pulse rounded-lg bg-black/8";

export default function TrainerSectionLoading() {
  return (
    <div
      className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}
      aria-busy="true"
      aria-label="Ładowanie sekcji"
    >
      <div className={cx(skeletonBlockClassName, "h-40 w-full md:h-[300px]")} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className={cx(skeletonBlockClassName, "h-7 w-48")} />
          <div className={cx(skeletonBlockClassName, "h-4 w-64")} />
        </div>
        <div className={cx(skeletonBlockClassName, "h-10 w-36 rounded-full")} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={`trainer-loading-tile-${index}`}
            className={cx(skeletonBlockClassName, "min-h-[4.75rem]")}
          />
        ))}
      </div>
      <div className={cx(skeletonBlockClassName, "h-56 w-full")} />
    </div>
  );
}