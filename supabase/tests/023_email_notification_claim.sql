BEGIN;
SELECT plan(11);

SELECT has_column('lpa', 'notification_sends', 'dedupe_key', 'dedupe_key column exists');
SELECT has_column('lpa', 'notification_sends', 'attempts', 'attempts column exists');
SELECT has_column('lpa', 'notification_sends', 'recipient_user_id', 'recipient_user_id column exists');

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'notification_sends'
      AND con.contype = 'u'
      AND pg_get_constraintdef(con.oid) LIKE '%dedupe_key%'
  ),
  'unique constraint on dedupe_key'
);

SELECT ok(
  NOT has_function_privilege('anon', 'lpa.claim_notification_send(text,text,uuid,uuid,date,text,integer,integer)', 'EXECUTE')
    AND NOT has_function_privilege('authenticated', 'lpa.claim_notification_send(text,text,uuid,uuid,date,text,integer,integer)', 'EXECUTE'),
  'anon and authenticated cannot execute claim_notification_send'
);

SELECT ok(
  has_function_privilege('service_role', 'lpa.claim_notification_send(text,text,uuid,uuid,date,text,integer,integer)', 'EXECUTE')
    AND has_function_privilege('service_role', 'lpa.mark_notification_send_sent(text)', 'EXECUTE')
    AND has_function_privilege('service_role', 'lpa.record_notification_send_failure(text,text,boolean,integer)', 'EXECUTE'),
  'service_role can execute notification send RPCs'
);

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    claimed boolean;
    claimed_again boolean;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e23-claim@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );


    claimed := lpa.claim_notification_send(
      'month_reminder:' || uid::text || ':2026-02',
      'month_reminder',
      uid,
      uid,
      DATE '2026-02-01',
      'month_reminder',
      3,
      10
    );
    IF claimed IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'expected first claim true';
    END IF;

    claimed_again := lpa.claim_notification_send(
      'month_reminder:' || uid::text || ':2026-02',
      'month_reminder',
      uid,
      uid,
      DATE '2026-02-01',
      'month_reminder',
      3,
      10
    );
    IF claimed_again IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'expected concurrent fresh claim false';
    END IF;
  END $do$;
$tap$, 'fresh claim blocks second claim until stale');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    key text;
    claimed boolean;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e23-stale@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );


    key := 'late_notice:' || uid::text || ':2026-03';
    PERFORM lpa.claim_notification_send(key, 'late_notice', uid, uid, DATE '2026-03-01', 'late_notice', 3, 0);

    UPDATE lpa.notification_sends
    SET last_attempt_at = now() - interval '2 minutes'
    WHERE dedupe_key = key;

    claimed := lpa.claim_notification_send(key, 'late_notice', uid, uid, DATE '2026-03-01', 'late_notice', 3, 0);
    IF claimed IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'expected stale retry claim true';
    END IF;
  END $do$;
$tap$, 'stale row can be reclaimed');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    key text;
    claimed boolean;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e23-max@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );


    key := 'deadline_day:' || uid::text || ':2026-04';
    INSERT INTO lpa.notification_sends (
      dedupe_key, trainer_id, kind, period_month, attempts, last_attempt_at
    )
    VALUES (key, uid, 'deadline_day', DATE '2026-04-01', 3, now() - interval '1 hour');

    claimed := lpa.claim_notification_send(key, 'deadline_day', uid, uid, DATE '2026-04-01', 'deadline_day', 3, 0);
    IF claimed IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'expected max attempts to block claim';
    END IF;
  END $do$;
$tap$, 'max attempts prevents claim');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    key text;
    claimed boolean;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e23-noretry@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );


    key := 'month_reminder:' || uid::text || ':2026-05';
    PERFORM lpa.claim_notification_send(key, 'month_reminder', uid, uid, DATE '2026-05-01', 'month_reminder', 3, 10);
    PERFORM lpa.record_notification_send_failure(key, 'provider rejected', false, 3);

    claimed := lpa.claim_notification_send(key, 'month_reminder', uid, uid, DATE '2026-05-01', 'month_reminder', 3, 10);
    IF claimed IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'expected non-retryable failure to cap attempts';
    END IF;
  END $do$;
$tap$, 'non-retryable failure caps attempts');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    key text;
    claimed boolean;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e23-sent@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );


    key := 'month_reminder:' || uid::text || ':2026-06';
    PERFORM lpa.claim_notification_send(key, 'month_reminder', uid, uid, DATE '2026-06-01', 'month_reminder', 3, 10);
    PERFORM lpa.mark_notification_send_sent(key);

    claimed := lpa.claim_notification_send(key, 'month_reminder', uid, uid, DATE '2026-06-01', 'month_reminder', 3, 10);
    IF claimed IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'expected sent row to never reclaim';
    END IF;
  END $do$;
$tap$, 'sent row never reclaimed');

SELECT * FROM finish();
ROLLBACK;