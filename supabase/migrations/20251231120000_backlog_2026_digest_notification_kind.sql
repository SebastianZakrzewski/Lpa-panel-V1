-- M10: allow backlog_2026_digest on notification_sends.kind.
-- Rollback: restore notification_sends_kind_check without backlog_2026_digest.

ALTER TABLE lpa.notification_sends
  DROP CONSTRAINT IF EXISTS notification_sends_kind_check;

ALTER TABLE lpa.notification_sends
  ADD CONSTRAINT notification_sends_kind_check CHECK (
    kind IN (
      'month_reminder',
      'late_notice',
      'deadline_day',
      'welcome',
      'report_submitted',
      'admin_overdue_summary',
      'admin_new_trainer',
      'backlog_2026_digest'
    )
  );