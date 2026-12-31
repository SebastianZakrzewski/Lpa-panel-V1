-- M10/M11: allow backlog_2026_digest and backlog_2026_complete on notification_sends.kind.
-- Rollback: restore notification_sends_kind_check without backlog_2026_* kinds.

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
      'backlog_2026_digest',
      'backlog_2026_complete'
    )
  );

-- M11 after-submit hook: service-role client counts rows for first-revision gate (cron module).
GRANT SELECT ON lpa.report_revisions TO service_role;