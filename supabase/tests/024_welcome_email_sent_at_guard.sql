BEGIN;
SELECT plan(5);

SELECT lives_ok($tap$
  CREATE TEMP TABLE e24_welcome_probe (
    trainer_id uuid NOT NULL
  ) ON COMMIT DROP;
  INSERT INTO e24_welcome_probe VALUES (gen_random_uuid());
$tap$, 'welcome_email_sent_at guard fixtures');

GRANT SELECT ON e24_welcome_probe TO authenticated, service_role;

INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
SELECT trainer_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e24-trainer@example.com', 'unused', now(),
  jsonb_build_object('app', 'lpa'), jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'),
  now(), now()
FROM e24_welcome_probe;

DELETE FROM lpa.trainers
WHERE id IN (SELECT trainer_id FROM e24_welcome_probe);

ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
INSERT INTO lpa.trainers (
  id,
  first_name,
  last_name,
  activation_status,
  first_reporting_month,
  welcome_email_sent_at
)
SELECT
  trainer_id,
  'W',
  'T',
  'active'::lpa.activation_status,
  date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date,
  NULL
FROM e24_welcome_probe;
ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM e24_welcome_probe),
  true
);

SELECT throws_ok(
  $trainer_set_welcome$
    UPDATE lpa.trainers
    SET welcome_email_sent_at = now()
    WHERE id = (SELECT trainer_id FROM e24_welcome_probe);
  $trainer_set_welcome$,
  'trainers: only service role may change welcome_email_sent_at',
  'authenticated trainer cannot set welcome_email_sent_at'
);

RESET role;

SET LOCAL role service_role;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);

UPDATE lpa.trainers
SET welcome_email_sent_at = timestamptz '2026-01-01 00:00:00+00'
WHERE id = (SELECT trainer_id FROM e24_welcome_probe);

RESET role;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM e24_welcome_probe),
  true
);

SELECT throws_ok(
  $trainer_clear_welcome$
    UPDATE lpa.trainers
    SET welcome_email_sent_at = NULL
    WHERE id = (SELECT trainer_id FROM e24_welcome_probe);
  $trainer_clear_welcome$,
  'trainers: only service role may change welcome_email_sent_at',
  'authenticated trainer cannot reset welcome_email_sent_at to null'
);

RESET role;

SET LOCAL role service_role;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);

SELECT lives_ok(
  $service_set_welcome$
    UPDATE lpa.trainers
    SET welcome_email_sent_at = now()
    WHERE id = (SELECT trainer_id FROM e24_welcome_probe);
  $service_set_welcome$,
  'service_role can update welcome_email_sent_at'
);

RESET role;

SELECT ok(
  (
    SELECT welcome_email_sent_at IS NOT NULL
    FROM lpa.trainers
    WHERE id = (SELECT trainer_id FROM e24_welcome_probe)
  ),
  'welcome_email_sent_at remains set after service_role update'
);

SELECT finish();
ROLLBACK;