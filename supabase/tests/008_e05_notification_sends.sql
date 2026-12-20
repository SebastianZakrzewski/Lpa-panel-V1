BEGIN;
SELECT plan(12);

SELECT has_table('lpa', 'notification_sends', 'notification_sends table exists');

SELECT ok(
  NOT has_table_privilege('anon', 'lpa.notification_sends', 'SELECT')
    AND NOT has_table_privilege('anon', 'lpa.notification_sends', 'INSERT')
    AND NOT has_table_privilege('anon', 'lpa.notification_sends', 'UPDATE')
    AND NOT has_table_privilege('anon', 'lpa.notification_sends', 'DELETE'),
  'anon has no privileges on notification_sends'
);

SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.notification_sends', 'SELECT')
    AND NOT has_table_privilege('authenticated', 'lpa.notification_sends', 'INSERT')
    AND NOT has_table_privilege('authenticated', 'lpa.notification_sends', 'UPDATE')
    AND NOT has_table_privilege('authenticated', 'lpa.notification_sends', 'DELETE'),
  'authenticated has no privileges on notification_sends'
);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class c
   JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'lpa' AND c.relname = 'notification_sends'),
  'RLS enabled on notification_sends'
);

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
  EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'notification_sends'
      AND con.contype = 'c'
      AND pg_get_constraintdef(con.oid) LIKE '%period_month%'
      AND pg_get_constraintdef(con.oid) LIKE '%date_trunc%'
  ),
  'period_month first-of-month CHECK'
);

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    dup uuid;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e05-claim@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.notification_sends (dedupe_key, trainer_id, kind, period_month, sent_at)
    VALUES ('month_reminder:' || uid::text || ':2026-02', uid, 'month_reminder', DATE '2026-02-01', NULL)
    ON CONFLICT DO NOTHING;

    INSERT INTO lpa.notification_sends (dedupe_key, trainer_id, kind, period_month, sent_at)
    VALUES ('month_reminder:' || uid::text || ':2026-02', uid, 'month_reminder', DATE '2026-02-01', NULL)
    ON CONFLICT DO NOTHING;

    SELECT id INTO dup
    FROM lpa.notification_sends
    WHERE dedupe_key = 'month_reminder:' || uid::text || ':2026-02';

    IF dup IS NULL THEN
      RAISE EXCEPTION 'expected one notification_sends row';
    END IF;
  END $do$;
$tap$, 'ON CONFLICT keeps one send row per triple');

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'notification_sends'
      AND con.contype = 'c'
      AND pg_get_constraintdef(con.oid) LIKE '%month_reminder%'
      AND pg_get_constraintdef(con.oid) LIKE '%deadline_day%'
      AND pg_get_constraintdef(con.oid) LIKE '%welcome%'
  ),
  'kind CHECK allows extended notification kinds'
);

SELECT ok(
  has_table_privilege('service_role', 'lpa.notification_sends', 'SELECT')
    AND has_table_privilege('service_role', 'lpa.notification_sends', 'INSERT')
    AND has_table_privilege('service_role', 'lpa.notification_sends', 'UPDATE')
    AND NOT has_table_privilege('service_role', 'lpa.notification_sends', 'DELETE')
    AND NOT has_table_privilege('service_role', 'lpa.notification_sends', 'TRUNCATE'),
  'service_role claim privileges on notification_sends without DELETE or TRUNCATE'
);

SELECT ok(
  has_table_privilege('service_role', 'lpa.workshop_documents', 'SELECT')
    AND NOT has_table_privilege('service_role', 'lpa.workshop_documents', 'INSERT')
    AND NOT has_table_privilege('service_role', 'lpa.workshop_documents', 'UPDATE')
    AND NOT has_table_privilege('service_role', 'lpa.workshop_documents', 'DELETE')
    AND NOT has_table_privilege('service_role', 'lpa.workshop_documents', 'TRUNCATE'),
  'service_role SELECT only on workshop_documents'
);

SELECT ok(
  has_table_privilege('service_role', 'lpa.monthly_reports', 'SELECT')
    AND NOT has_table_privilege('service_role', 'lpa.monthly_reports', 'INSERT')
    AND NOT has_table_privilege('service_role', 'lpa.monthly_reports', 'UPDATE')
    AND NOT has_table_privilege('service_role', 'lpa.monthly_reports', 'DELETE')
    AND NOT has_table_privilege('service_role', 'lpa.monthly_reports', 'TRUNCATE'),
  'service_role SELECT only on monthly_reports'
);

SELECT ok(
  has_table_privilege('service_role', 'lpa.app_config', 'SELECT')
    AND NOT has_table_privilege('service_role', 'lpa.app_config', 'INSERT')
    AND NOT has_table_privilege('service_role', 'lpa.app_config', 'UPDATE')
    AND NOT has_table_privilege('service_role', 'lpa.app_config', 'DELETE')
    AND NOT has_table_privilege('service_role', 'lpa.app_config', 'TRUNCATE'),
  'service_role SELECT only on app_config'
);

SELECT * FROM finish();
ROLLBACK;