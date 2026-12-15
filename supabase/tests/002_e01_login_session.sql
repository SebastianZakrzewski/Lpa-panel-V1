BEGIN;
SELECT plan(8);

SELECT policies_are(
  'lpa',
  'trainers',
  ARRAY[
    'trainers_select_admin',
    'trainers_select_own',
    'trainers_update_admin',
    'trainers_update_own'
  ]
);

SELECT policy_cmd_is(
  'lpa',
  'trainers',
  'trainers_select_admin',
  'SELECT',
  'trainers_select_admin is SELECT'
);

SELECT policy_cmd_is(
  'lpa',
  'trainers',
  'trainers_select_own',
  'SELECT',
  'trainers_select_own is SELECT'
);

SELECT policy_cmd_is(
  'lpa',
  'trainers',
  'trainers_update_admin',
  'UPDATE',
  'trainers_update_admin is UPDATE (baseline unchanged; E01 adds no policy)'
);

SELECT policy_cmd_is(
  'lpa',
  'trainers',
  'trainers_update_own',
  'UPDATE',
  'trainers_update_own is UPDATE'
);

CREATE TABLE e01_login_session_probe (
  trainer_a uuid NOT NULL,
  trainer_b uuid NOT NULL
);

GRANT SELECT ON e01_login_session_probe TO authenticated;
GRANT SELECT ON e01_login_session_probe TO anon;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid_a uuid := gen_random_uuid();
    uid_b uuid := gen_random_uuid();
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
       jsonb_build_object('app', 'lpa'), now(), now());

    DELETE FROM lpa.trainers WHERE id IN (uid_a, uid_b);

    INSERT INTO lpa.trainers (
      id,
      first_name,
      last_name,
      activation_status,
      first_reporting_month,
      company_name
    )
    VALUES
      (
        uid_a,
        'A',
        'One',
        'active',
        date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date,
        'Firma A'
      ),
      (
        uid_b,
        'B',
        'Two',
        'active',
        date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date,
        'Firma B'
      );

    INSERT INTO lpa.user_roles (user_id, role) VALUES
      (uid_a, 'trainer'),
      (uid_b, 'trainer');

    DELETE FROM e01_login_session_probe;
    INSERT INTO e01_login_session_probe (trainer_a, trainer_b) VALUES (uid_a, uid_b);
  END
  $do$;
$$, 'login session fixtures');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (
    SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text
    FROM e01_login_session_probe
  ),
  true
);

UPDATE lpa.trainers
SET company_name = 'Zmienione przez innego trenera'
WHERE id = (SELECT trainer_b FROM e01_login_session_probe);

SELECT is(
  (
    SELECT company_name
    FROM lpa.trainers
    WHERE id = (SELECT trainer_b FROM e01_login_session_probe)
  ),
  'Firma B',
  'trainer cannot update another trainer row (E01-REQ-91)'
);

RESET role;

SET LOCAL role anon;
SELECT throws_ilike(
  $anon_trainers$
    SELECT count(*)::int
    FROM lpa.trainers
    WHERE id = (SELECT trainer_a FROM e01_login_session_probe)
  $anon_trainers$,
  '%permission denied%',
  'anonymous cannot read trainer rows (E01-REQ-91)'
);
RESET role;

SELECT finish();
ROLLBACK;