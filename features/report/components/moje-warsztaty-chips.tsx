import {
  MOJE_WARSZTATY_TILE_STATUS_TODO,
  MOJE_WARSZTATY_TILE_STATUS_ZERO,
  STAGE_OPEN_CHIP,
  STAGE_SUBMITTED_CHIP,
} from "@/features/report/domain/report-messages";
import { cx } from "@/utils/cx";

const chipBase = "inline-flex rounded-full px-2 py-0.5 text-xs font-medium";

export function MonthTileChip({ label, variant }: { label: string; variant: string }) {
  const className = cx(
    chipBase,
    variant === STAGE_OPEN_CHIP && "bg-[var(--color-report-draft-bg)] text-[var(--color-report-draft-text)]",
    variant === STAGE_SUBMITTED_CHIP && "bg-success-primary text-success-primary",
    variant === MOJE_WARSZTATY_TILE_STATUS_TODO &&
      "bg-[var(--color-report-backlog-bg)] text-[var(--color-report-backlog-text)]",
    variant === MOJE_WARSZTATY_TILE_STATUS_ZERO && "bg-warning-primary text-warning-primary",
  );
  return <span className={className}>{label}</span>;
}

export function WorkshopListStatusChip({
  label,
  submitted,
}: {
  label: string;
  submitted: boolean;
}) {
  return (
    <span
      className={cx(
        chipBase,
        submitted
          ? "bg-success-primary text-success-primary"
          : "bg-[var(--color-report-draft-bg)] text-[var(--color-report-draft-text)]",
      )}
    >
      {label}
    </span>
  );
}