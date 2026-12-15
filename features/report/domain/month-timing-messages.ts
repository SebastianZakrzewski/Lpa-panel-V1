import type { MonthTiming } from "@/features/report/domain/classify-months";
import {
  TIMING_BACKLOG_TRAINER_MESSAGE,
  TIMING_LATE_TRAINER_MESSAGE,
} from "@/features/report/domain/report-messages";

/** Trainer-only copy on SCR-07; admin cells use {@link timingLabel} without a sentence. */
export function trainerTimingMessage(timing: MonthTiming): string | null {
  switch (timing) {
    case "late":
      return TIMING_LATE_TRAINER_MESSAGE;
    case "backlog":
      return TIMING_BACKLOG_TRAINER_MESSAGE;
    default:
      return null;
  }
}