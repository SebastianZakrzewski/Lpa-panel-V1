export const NOTIFICATION_KINDS = ["month_reminder", "late_notice"] as const;

export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];