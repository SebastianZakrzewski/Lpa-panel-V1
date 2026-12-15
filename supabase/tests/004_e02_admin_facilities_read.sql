BEGIN;
SELECT plan(3);

CREATE TEMP TABLE e02_admin_read_probe (
  trainer_a uuid NOT NULL,
  trainer_b uuid NOT NULL,
  admin_user uuid NOT NULL,
  baseline_active int NOT NULL
);

GRANT SELECT ON e02_admin_read_probe TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid_a uuid := gen_random_uuid();
    uid_b uuid := gen_random_uuid();
    uid_admin uuid := gen_random_uuid();
    baseline int;
  BEGIN
  SELECT count(*)::int INTO baseline FROM lpa.facilities WHERE archived_at IS NULL;

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES
      (uid_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e02-admin-read-a@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
      (uid_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e02-admin-read-b@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
      (uid_admin, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e02-admin-read-admin@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now());

    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES
      (uid_a, 'A', 'Test', 'active', date_trunc('month', now())::date),
      (uid_b, 'B', 'Test', 'active', date_trunc('month', now())::date);

    INSERT INTO lpa.user_roles (user_id, role)
    VALUES (uid_admin, 'admin');

    INSERT INTO lpa.facilities (owner_trainer_id, kind, name, city)
    VALUES
      (uid_a, 'school', 'Placówka pg A', 'Miasto A'),
      (uid_b, 'school', 'Placówka pg B', 'Miasto B');

    DELETE FROM e02_admin_read_probe;
    INSERT INTO e02_admin_read_probe (trainer_a, trainer_b, admin_user, baseline_active)
    VALUES (uid_a, uid_b, uid_admin, baseline);
  END
  $do$;
$$, 'admin facilities read fixtures');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (
    SELECT json_build_object('sub', admin_user::text, 'role', 'authenticated')::text
    FROM e02_admin_read_probe
  ),
  true
);

SELECT is(
  (SELECT count(*)::int FROM lpa.facilities WHERE archived_at IS NULL),
  (SELECT baseline_active + 2 FROM e02_admin_read_probe),
  'admin JWT reads every active facility row (E02-REQ-123)'
);

SELECT set_config(
  'request.jwt.claims',
  (
    SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text
    FROM e02_admin_read_probe
  ),
  true
);

SELECT is(
  (SELECT count(*)::int FROM lpa.facilities WHERE archived_at IS NULL),
  (
    SELECT count(*)::int
    FROM lpa.facilities
    WHERE archived_at IS NULL
      AND owner_trainer_id = (SELECT trainer_a FROM e02_admin_read_probe)
  ),
  'trainer JWT active row count equals own rows only, not global admin list (E02-REQ-124, INV-3)'
);

RESET role;

SELECT finish();
ROLLBACK;