-- Email automation M4–M6: extend notification_sends, dedupe_key, atomic claim RPCs.
-- Rollback (manual): drop functions claim_notification_send, mark_notification_send_sent,
--   record_notification_send_failure; revert columns/constraints to 20251215130100_e05_notification_sends.

ALTER TABLE lpa.notification_sends
  ADD COLUMN IF NOT EXISTS recipient_user_id uuid REFERENCES auth.users (id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS subject_key text,
  ADD COLUMN IF NOT EXISTS attempts smallint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_attempt_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_error text,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS dedupe_key text;

UPDATE lpa.notification_sends
SET dedupe_key = kind || ':' || trainer_id::text || ':' || to_char(period_month, 'YYYY-MM')
WHERE dedupe_key IS NULL;

ALTER TABLE lpa.notification_sends
  ALTER COLUMN dedupe_key SET NOT NULL;

ALTER TABLE lpa.notification_sends
  DROP CONSTRAINT IF EXISTS notification_sends_trainer_kind_month_key;

ALTER TABLE lpa.notification_sends
  ADD CONSTRAINT notification_sends_dedupe_key_key UNIQUE (dedupe_key);

ALTER TABLE lpa.notification_sends
  ALTER COLUMN period_month DROP NOT NULL;

ALTER TABLE lpa.notification_sends
  DROP CONSTRAINT IF EXISTS notification_sends_period_month_first_of_month;

ALTER TABLE lpa.notification_sends
  ADD CONSTRAINT notification_sends_period_month_first_of_month CHECK (
    period_month IS NULL
    OR period_month = date_trunc('month', period_month::timestamp without time zone)::date
  );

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
      'admin_new_trainer'
    )
  );

CREATE OR REPLACE FUNCTION lpa.claim_notification_send(
  p_dedupe_key text,
  p_kind text,
  p_trainer_id uuid,
  p_recipient_user_id uuid,
  p_period_month date,
  p_subject_key text,
  p_max_attempts integer DEFAULT 3,
  p_stale_minutes integer DEFAULT 10
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_row lpa.notification_sends%ROWTYPE;
  v_claimable boolean;
BEGIN
  INSERT INTO lpa.notification_sends (
    dedupe_key,
    trainer_id,
    kind,
    period_month,
    recipient_user_id,
    subject_key,
    sent_at,
    attempts,
    last_attempt_at
  )
  VALUES (
    p_dedupe_key,
    p_trainer_id,
    p_kind,
    p_period_month,
    p_recipient_user_id,
    p_subject_key,
    NULL,
    0,
    NULL
  )
  ON CONFLICT (dedupe_key) DO NOTHING;

  SELECT *
  INTO v_row
  FROM lpa.notification_sends
  WHERE dedupe_key = p_dedupe_key
  FOR UPDATE SKIP LOCKED;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  v_claimable :=
    v_row.sent_at IS NULL
    AND v_row.attempts < p_max_attempts
    AND (
      v_row.attempts = 0
      OR v_row.last_attempt_at IS NULL
      OR v_row.last_attempt_at < (now() - make_interval(mins => p_stale_minutes))
    );

  IF NOT v_claimable THEN
    RETURN false;
  END IF;

  UPDATE lpa.notification_sends
  SET
    attempts = v_row.attempts + 1,
    last_attempt_at = now(),
    recipient_user_id = COALESCE(recipient_user_id, p_recipient_user_id),
    subject_key = COALESCE(subject_key, p_subject_key)
  WHERE dedupe_key = p_dedupe_key;

  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION lpa.mark_notification_send_sent(p_dedupe_key text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  UPDATE lpa.notification_sends
  SET
    sent_at = now(),
    last_error = NULL
  WHERE dedupe_key = p_dedupe_key
    AND sent_at IS NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION lpa.record_notification_send_failure(
  p_dedupe_key text,
  p_error text,
  p_retryable boolean,
  p_max_attempts integer DEFAULT 3
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  UPDATE lpa.notification_sends
  SET
    last_error = left(p_error, 500),
    attempts = CASE
      WHEN p_retryable THEN attempts
      ELSE GREATEST(attempts, p_max_attempts)
    END
  WHERE dedupe_key = p_dedupe_key
    AND sent_at IS NULL;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.claim_notification_send(
  text, text, uuid, uuid, date, text, integer, integer
) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION lpa.mark_notification_send_sent(text) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION lpa.record_notification_send_failure(text, text, boolean, integer)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION lpa.claim_notification_send(
  text, text, uuid, uuid, date, text, integer, integer
) TO service_role;

GRANT EXECUTE ON FUNCTION lpa.mark_notification_send_sent(text) TO service_role;

GRANT EXECUTE ON FUNCTION lpa.record_notification_send_failure(text, text, boolean, integer)
TO service_role;