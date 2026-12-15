BEGIN;
SELECT plan(6);

SELECT ok(
  NOT has_function_privilege('anon', 'lpa.set_trainer_signup_defaults()', 'EXECUTE'),
  'anon cannot execute set_trainer_signup_defaults'
);

SELECT ok(
  NOT has_function_privilege('authenticated', 'lpa.set_trainer_signup_defaults()', 'EXECUTE'),
  'authenticated cannot execute set_trainer_signup_defaults'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_trigger t
    INNER JOIN pg_class c ON c.oid = t.tgrelid
    INNER JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'lpa'
      AND c.relname = 'trainers'
      AND NOT t.tgisinternal
      AND t.tgname = 'trainers_set_signup_defaults'
  ),
  'trainers_set_signup_defaults trigger exists on lpa.trainers'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_trigger t
    INNER JOIN pg_class c ON c.oid = t.tgrelid
    INNER JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'lpa'
      AND c.relname = 'trainers'
      AND NOT t.tgisinternal
      AND t.tgname = 'trainers_set_signup_defaults'
      AND t.tgenabled IN ('O', 'A')
  ),
  'trainers_set_signup_defaults trigger is enabled'
);

CREATE TEMP TABLE e01_revoke_signup_probe (trainer_id uuid NOT NULL);

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
  BEGIN
    INSERT INTO auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at
    )
    VALUES (
      uid,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'revoke-signup-probe@example.com',
      'unused',
      now(),
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa'),
      now(),
      now()
    );

    DELETE FROM lpa.trainers WHERE id = uid;

    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
      VALUES (uid, 'A', 'B', 'pending', NULL);

    DELETE FROM e01_revoke_signup_probe;
    INSERT INTO e01_revoke_signup_probe (trainer_id) VALUES (uid);
  END
  $do$;
$tap$, 'pending trainer insert still fires signup defaults trigger');

SELECT is(
  (
    SELECT t.activation_status::text
    FROM lpa.trainers t
    INNER JOIN e01_revoke_signup_probe p ON p.trainer_id = t.id
  ),
  'active',
  'signup defaults still activate pending trainer after EXECUTE revoke'
);

SELECT finish();
ROLLBACK;