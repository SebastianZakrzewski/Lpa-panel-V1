BEGIN;
SELECT plan(4);

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e24-m10@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.notification_sends (
      dedupe_key,
      kind,
      trainer_id,
      recipient_user_id,
      period_month,
      subject_key
    )
    VALUES (
      'backlog_2026_digest:' || uid::text || ':2027-01-01',
      'backlog_2026_digest',
      uid,
      uid,
      '2026-12-01',
      'backlog_2026_digest'
    );

    DELETE FROM lpa.notification_sends WHERE trainer_id = uid;
    DELETE FROM lpa.trainers WHERE id = uid;
    DELETE FROM auth.users WHERE id = uid;
  END
  $do$;
$tap$, 'backlog_2026_digest kind passes notification_sends_kind_check');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e24-m11@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.notification_sends (
      dedupe_key,
      kind,
      trainer_id,
      recipient_user_id,
      period_month,
      subject_key
    )
    VALUES (
      'backlog_2026_complete:' || uid::text,
      'backlog_2026_complete',
      uid,
      uid,
      '2026-12-01',
      'backlog_2026_complete'
    );

    DELETE FROM lpa.notification_sends WHERE trainer_id = uid;
    DELETE FROM lpa.trainers WHERE id = uid;
    DELETE FROM auth.users WHERE id = uid;
  END
  $do$;
$tap$, 'backlog_2026_complete kind passes notification_sends_kind_check');

SELECT throws_ok($tap$
  INSERT INTO lpa.notification_sends (
    dedupe_key,
    kind,
    trainer_id,
    recipient_user_id,
    period_month,
    subject_key
  )
  SELECT
    'backlog_2026_digest:' || gen_random_uuid()::text || ':2027-01-02',
    'not_a_real_kind',
    gen_random_uuid(),
    gen_random_uuid(),
    '2026-12-01',
    'x';
$tap$, '23514', NULL, 'unknown kind still rejected');

SELECT ok(
  has_table_privilege('service_role', 'lpa.report_revisions', 'SELECT')
    AND NOT has_table_privilege('service_role', 'lpa.report_revisions', 'INSERT')
    AND NOT has_table_privilege('service_role', 'lpa.report_revisions', 'UPDATE')
    AND NOT has_table_privilege('service_role', 'lpa.report_revisions', 'DELETE')
    AND NOT has_table_privilege('service_role', 'lpa.report_revisions', 'TRUNCATE'),
  'service_role SELECT only on report_revisions (M11 revision count)'
);

SELECT * FROM finish();
ROLLBACK;
