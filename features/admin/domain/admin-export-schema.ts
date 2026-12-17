import { CalendarDate } from "@internationalized/date";
import { z } from "zod";

const REPORTING_FLOOR = new CalendarDate(2026, 1, 1);

function parseMonthIso(raw: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-01$/.exec(raw);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    return null;
  }
  try {
    return new CalendarDate(year, month, 1);
  } catch {
    return null;
  }
}

export const exportMonthQuerySchema = z
  .object({
    month: z
      .string()
      .regex(/^\d{4}-\d{2}-01$/, "month must be YYYY-MM-01")
      .superRefine((value, ctx) => {
        const parsed = parseMonthIso(value);
        if (!parsed) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: "invalid calendar month" });
          return;
        }
        if (parsed.compare(REPORTING_FLOOR) < 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: "before reporting floor" });
        }
      }),
  })
  .strict();

export type ExportMonthQuery = z.infer<typeof exportMonthQuerySchema>;

export function parseExportMonthSearchParam(raw: string | null): ExportMonthQuery | null {
  if (!raw) {
    return null;
  }
  const normalized = /^\d{4}-\d{2}$/.test(raw) ? `${raw}-01` : raw;
  const parsed = exportMonthQuerySchema.safeParse({ month: normalized });
  return parsed.success ? parsed.data : null;
}