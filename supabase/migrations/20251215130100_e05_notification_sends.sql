-- E05.1 G10: idempotency log for MSG-01 and MSG-02 (AD-67).
-- Rollback: DROP TABLE IF EXISTS lpa.notification_sends;

CREATE TABLE lpa.notification_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_id uuid NOT NULL REFERENCES lpa.trainers(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('month_reminder', 'late_notice')),
  period_month date NOT NULL,
  sent_at timestamptz NULL,
  CONSTRAINT notification_sends_period_month_first_of_month CHECK (
    period_month = date_trunc('month', period_month::timestamp without time zone)::date
  ),
  CONSTRAINT notification_sends_trainer_kind_month_key UNIQUE (trainer_id, kind, period_month)
);

ALTER TABLE lpa.notification_sends ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON lpa.notification_sends FROM PUBLIC, anon, authenticated;

-- service_role grants: consumed only by app/api/cron/notices (reminder cron module).
GRANT SELECT, INSERT, UPDATE ON lpa.notification_sends TO service_role;
GRANT SELECT ON lpa.workshop_documents TO service_role;
GRANT SELECT ON lpa.monthly_reports TO service_role;
GRANT SELECT ON lpa.app_config TO service_role;