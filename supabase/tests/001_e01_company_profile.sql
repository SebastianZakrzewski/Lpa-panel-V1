BEGIN;
SELECT plan(8);

SELECT has_column('lpa', 'trainers', 'company_name', 'company_name exists');
SELECT has_column('lpa', 'trainers', 'company_tax_id', 'company_tax_id exists');

SELECT ok(
  lpa.profile_text_rejects_pesel(concat('4405140135', '9')) = false,
  'PESEL-shaped value fails profile_text_rejects_pesel'
);

SELECT ok(
  lpa.profile_text_rejects_pesel('1234567890') = true,
  'harmless digits pass profile_text_rejects_pesel'
);

-- Signup defaults: pending -> active, null month -> Warsaw month (via auth.users -> trigger chain)
SELECT lives_ok($$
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
    'trainer-defaults@example.com',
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
  PERFORM 1 FROM lpa.trainers t
    WHERE t.id = uid
      AND t.activation_status = 'active'
      AND t.first_reporting_month IS NOT NULL;
  END
  $do$;
$$, 'signup defaults activate pending and set month');

SELECT finish();
ROLLBACK;