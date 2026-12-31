export const NOTIFICATION_KINDS = [
  "month_reminder",
  "late_notice",
  "deadline_day",
  "welcome",
  "report_submitted",
  "admin_overdue_summary",
  "admin_new_trainer",
  "backlog_2026_digest",
  "backlog_2026_complete",
] as const;

export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export const REMINDER_CRON_KINDS = ["month_reminder", "deadline_day", "late_notice"] as const;

export type ReminderCronKind = (typeof REMINDER_CRON_KINDS)[number];