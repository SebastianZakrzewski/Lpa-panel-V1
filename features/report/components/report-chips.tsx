import type { MonthTiming } from "@/features/report/domain/classify-months";
import {
  STAGE_MISSING_CHIP,
  STAGE_OPEN_CHIP,
  STAGE_SUBMITTED_CHIP,
  TIMING_BACKLOG_LABEL,
  TIMING_LATE_LABEL,
  TIMING_ON_TIME_LABEL,
  WORKSHOPS_REPORT_CHIP,
  ZERO_REPORT_CHIP,
} from "@/features/report/domain/report-messages";

const chipBase =
  "inline-flex rounded-full px-2 py-0.5 text-xs font-medium";

export function timingLabel(timing: MonthTiming): string {
  switch (timing) {
    case "on_time":
      return TIMING_ON_TIME_LABEL;
    case "late":
      return TIMING_LATE_LABEL;
    case "backlog":
      return TIMING_BACKLOG_LABEL;
  }
}

export function TimingChip({ timing }: { timing: MonthTiming }) {
  const label = timingLabel(timing);
  const className =
    timing === "on_time"
      ? `${chipBase} bg-success-secondary text-success-primary`
      : timing === "late"
        ? `${chipBase} bg-warning-50 text-warning-700`
        : `${chipBase} bg-[#F6E4E8] text-[#6B2D3C]`;

  return <span className={className}>{label}</span>;
}

export function StageChip({ status }: { status: "missing" | "open" | "submitted" }) {
  const label =
    status === "submitted"
      ? STAGE_SUBMITTED_CHIP
      : status === "open"
        ? STAGE_OPEN_CHIP
        : STAGE_MISSING_CHIP;
  const className =
    status === "submitted"
      ? `${chipBase} bg-success-secondary text-success-primary`
      : status === "open"
        ? `${chipBase} bg-brand-secondary text-brand-primary`
        : `${chipBase} bg-secondary text-secondary`;

  return <span className={className}>{label}</span>;
}

export function KindChip({ kind }: { kind: "workshops" | "zero" }) {
  const label = kind === "zero" ? ZERO_REPORT_CHIP : WORKSHOPS_REPORT_CHIP;
  return (
    <span className={`${chipBase} bg-brand-secondary text-brand-primary`}>{label}</span>
  );
}