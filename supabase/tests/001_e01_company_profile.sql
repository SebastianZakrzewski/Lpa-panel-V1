BEGIN;
SELECT plan(11);

SELECT has_column('lpa', 'trainers', 'company_name', 'company_name exists');
SELECT has_column('lpa', 'trainers', 'company_tax_id', 'company_tax_id exists');

SELECT ok(
  lpa.profile_text_rejects_pesel(concat('4405140135', '9')) = false,
  'exact PESEL-shaped value fails profile_text_rejects_pesel'
);

SELECT ok(
  lpa.profile_text_rejects_pesel(concat('prefix4405140135', '9suffix')) = false,
  'embedded PESEL window fails profile_text_rejects_pesel'
);

SELECT ok(
  lpa.profile_text_rejects_pesel('1234567890') = true,
  'harmless digits pass profile_text_rejects_pesel'
);

SELECT ok(
  lpa.profile_text_rejects_pesel(concat('4405140135', '9', '0')) = false,
  'PESEL plus extra digit still fails'
);

CREATE TEMP TABLE e01_signup_probe (trainer_id uuid NOT NULL);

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

    DELETE FROM e01_signup_probe;
    INSERT INTO e01_signup_probe (trainer_id) VALUES (uid);
  END
  $do$;
$$, 'signup defaults fixture inserts pending trainer');

SELECT is(
  (
    SELECT t.activation_status::text
    FROM lpa.trainers t
    INNER JOIN e01_signup_probe p ON p.trainer_id = t.id
  ),
  'active',
  'signup defaults activate pending trainer row'
);

SELECT ok(
  (
    SELECT t.first_reporting_month IS NOT NULL
    FROM lpa.trainers t
    INNER JOIN e01_signup_probe p ON p.trainer_id = t.id
  ),
  'signup defaults set first_reporting_month'
);

SELECT throws_ok(
  $guard$
    UPDATE lpa.trainers
    SET billing = jsonb_build_object('changed', true)
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $guard$,
  'trainers: only administrators may change billing',
  'non-admin cannot change billing (E01-REQ-47)'
);

SELECT throws_ilike(
  $nip$
    UPDATE lpa.trainers
    SET company_tax_id = '123456789'
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $nip$,
  '%trainers_company_tax_id_ten_digits%',
  'company_tax_id must be 10 digits when set'
);

SELECT finish();
ROLLBACK;