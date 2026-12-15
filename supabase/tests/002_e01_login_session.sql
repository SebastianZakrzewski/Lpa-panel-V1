BEGIN;
SELECT plan(4);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'trainers'
      AND cmd = 'UPDATE'
      AND policyname = 'trainers_update_admin'
  ),
  0,
  'admin trainer profile update policy absent (E01-REQ-94)'
);

CREATE TEMP TABLE e01_login_session_probe (trainer_a uuid, trainer_b uuid, admin_id uuid);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid_a uuid := gen_random_uuid();
    uid_b uuid := gen_random_uuid();
    uid_admin uuid := gen_random_uuid();
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES
      (uid_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       'trainer-a@example.com', crypt('haslo1234', gen_salt('bf')), now(), '{}'::jsonb,
       jsonb_build_object('app', 'lpa'), now(), now()),
      (uid_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       'trainer-b@example.com', crypt('haslo1234', gen_salt('bf')), now(), '{}'::jsonb,
       jsonb_build_object('app', 'lpa'), now(), now()),
      (uid_admin, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       'admin-login@example.com', crypt('haslo1234', gen_salt('bf')), now(), '{}'::jsonb,
       jsonb_build_object('app', 'lpa'), now(), now());

    DELETE FROM lpa.trainers WHERE id IN (uid_a, uid_b, uid_admin);

    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, company_name)
    VALUES
      (uid_a, 'A', 'One', 'active', 'Firma A'),
      (uid_b, 'B', 'Two', 'active', 'Firma B'),
      (uid_admin, 'Ad', 'Min', 'active', 'Admin Co');

    INSERT INTO lpa.user_roles (user_id, role) VALUES
      (uid_a, 'trainer'),
      (uid_b, 'trainer'),
      (uid_admin, 'admin');

    DELETE FROM e01_login_session_probe;
    INSERT INTO e01_login_session_probe (trainer_a, trainer_b, admin_id)
    VALUES (uid_a, uid_b, uid_admin);
  END
  $do$;
$$, 'login session fixtures');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', (SELECT admin_id::text FROM e01_login_session_probe),
    'role', 'authenticated'
  )::text,
  true
);

UPDATE lpa.trainers
SET company_name = 'Zmienione przez admina'
WHERE id = (SELECT trainer_b FROM e01_login_session_probe);

SELECT is(
  (
    SELECT company_name
    FROM lpa.trainers
    WHERE id = (SELECT trainer_b FROM e01_login_session_probe)
  ),
  'Firma B',
  'admin cannot update another trainer profile (E01-REQ-94)'
);

RESET role;

SET LOCAL role anon;
SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.trainers
    WHERE id = (SELECT trainer_a FROM e01_login_session_probe)
  ),
  0,
  'anonymous cannot read trainer rows (E01-REQ-91)'
);
RESET role;

SELECT finish();
ROLLBACK;