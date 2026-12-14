BEGIN;
SELECT plan(42);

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
CREATE TEMP TABLE e01_month_probe (trainer_id uuid NOT NULL);
CREATE TEMP TABLE e01_preset_month_probe (trainer_id uuid NOT NULL);
CREATE TEMP TABLE e01_no_signup_source (trainer_id uuid);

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

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fixed_created timestamptz := timestamptz '2025-01-31 23:00:00+00';
    expected_month date := date_trunc(
      'month',
      (fixed_created AT TIME ZONE 'Europe/Warsaw')
    )::date;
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
      'warsaw-month@example.com',
      'unused',
      now(),
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa'),
      now(),
      now()
    );

    DELETE FROM lpa.trainers WHERE id = uid;

    INSERT INTO lpa.trainers (
      id,
      first_name,
      last_name,
      activation_status,
      first_reporting_month,
      created_at
    )
    VALUES (uid, 'A', 'B', 'pending', NULL, fixed_created);

    DELETE FROM e01_month_probe;
    INSERT INTO e01_month_probe (trainer_id) VALUES (uid);

    IF (
      SELECT t.first_reporting_month
      FROM lpa.trainers t
      WHERE t.id = uid
    ) IS DISTINCT FROM expected_month THEN
      RAISE EXCEPTION 'warsaw month mismatch: got % expected %',
        (SELECT t.first_reporting_month FROM lpa.trainers t WHERE t.id = uid),
        expected_month;
    END IF;
  END
  $do$;
$$, 'signup defaults use Warsaw month from trainer created_at');

SELECT is(
  (
    SELECT t.first_reporting_month
    FROM lpa.trainers t
    INNER JOIN e01_month_probe p ON p.trainer_id = t.id
  ),
  date_trunc('month', timestamptz '2025-01-31 23:00:00+00' AT TIME ZONE 'Europe/Warsaw')::date,
  'first_reporting_month equals Warsaw calendar month when UTC month differs'
);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    preset date := date '2024-11-01';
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
      'preset-month@example.com',
      'unused',
      now(),
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'),
      now(),
      now()
    );

    DELETE FROM lpa.trainers WHERE id = uid;

    INSERT INTO lpa.trainers (
      id,
      first_name,
      last_name,
      activation_status,
      first_reporting_month
    )
    VALUES (uid, 'A', 'B', 'pending', preset);

    DELETE FROM e01_preset_month_probe;
    INSERT INTO e01_preset_month_probe (trainer_id) VALUES (uid);
  END
  $do$;
$$, 'preset-month fixture keeps an existing month');

SELECT is(
  (
    SELECT t.first_reporting_month
    FROM lpa.trainers t
    INNER JOIN e01_preset_month_probe p ON p.trainer_id = t.id
  ),
  date '2024-11-01',
  'pre-set first_reporting_month is unchanged by signup defaults'
);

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
      'no-signup-source@example.com',
      'unused',
      now(),
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa'),
      now(),
      now()
    );

    DELETE FROM e01_no_signup_source;
    INSERT INTO e01_no_signup_source (trainer_id)
    SELECT t.id FROM lpa.trainers t WHERE t.id = uid;
  END
  $do$;
$$, 'auth insert without signup_source still provisions a trainer row');

SELECT ok(
  (SELECT trainer_id IS NOT NULL FROM e01_no_signup_source),
  'trainer row exists when signup_source metadata is absent'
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

SELECT throws_ok(
  $guard_activation$
    UPDATE lpa.trainers
    SET activation_status = 'inactive'::lpa.activation_status
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $guard_activation$,
  'trainers: only administrators may change activation, certification, or reporting months',
  'non-admin cannot change activation_status'
);

SELECT throws_ok(
  $guard_email$
    UPDATE lpa.trainers
    SET email = 'other@example.com'
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $guard_email$,
  'trainers: only administrators may change login email',
  'non-admin cannot change trainer email'
);

SELECT throws_ok(
  $guard_cert$
    UPDATE lpa.trainers
    SET certification_verified = true
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $guard_cert$,
  'trainers: only administrators may change activation, certification, or reporting months',
  'non-admin cannot change certification_verified'
);

SELECT throws_ok(
  $guard_month$
    UPDATE lpa.trainers
    SET first_reporting_month = date '2020-01-01'
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $guard_month$,
  'trainers: only administrators may change activation, certification, or reporting months',
  'non-admin cannot change first_reporting_month'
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

SELECT ok(
  lpa.profile_text_rejects_pesel(
    translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(65296) || chr(65297) || chr(65298) || chr(65299) || chr(65300)
        || chr(65301) || chr(65302) || chr(65303) || chr(65304) || chr(65305)
    )
  ) = false,
  'fullwidth PESEL window fails profile_text_rejects_pesel'
);

SELECT lives_ok(
  $seed$
    UPDATE lpa.trainers
    SET
      company_name = 'Safe Co',
      company_tax_id = '1234567890',
      company_address = 'ul. Testowa 1'
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $seed$,
  'seed company profile for PESEL update checks'
);

SELECT throws_ok(
  $pesel_name$
    UPDATE lpa.trainers
    SET company_name = concat('4405140135', '9')
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_name$,
  'new row for relation "trainers" violates check constraint "trainers_company_name_rejects_pesel"',
  'ASCII PESEL window rejected on company_name'
);

SELECT is(
  (SELECT company_name FROM lpa.trainers WHERE id = (SELECT trainer_id FROM e01_signup_probe)),
  'Safe Co',
  'company_name unchanged after rejected PESEL update'
);

SELECT throws_ok(
  $pesel_name_fw$
    UPDATE lpa.trainers
    SET company_name = translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(65296) || chr(65297) || chr(65298) || chr(65299) || chr(65300)
        || chr(65301) || chr(65302) || chr(65303) || chr(65304) || chr(65305)
    )
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_name_fw$,
  'new row for relation "trainers" violates check constraint "trainers_company_name_rejects_pesel"',
  'fullwidth PESEL window rejected on company_name'
);

SELECT throws_ok(
  $pesel_tax$
    UPDATE lpa.trainers
    SET company_tax_id = concat('4405140135', '9')
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_tax$,
  'new row for relation "trainers" violates check constraint "trainers_company_tax_id_rejects_pesel"',
  'ASCII PESEL window rejected on company_tax_id'
);

SELECT is(
  (SELECT company_tax_id FROM lpa.trainers WHERE id = (SELECT trainer_id FROM e01_signup_probe)),
  '1234567890',
  'company_tax_id unchanged after rejected PESEL update'
);

SELECT throws_ok(
  $pesel_tax_fw$
    UPDATE lpa.trainers
    SET company_tax_id = translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(65296) || chr(65297) || chr(65298) || chr(65299) || chr(65300)
        || chr(65301) || chr(65302) || chr(65303) || chr(65304) || chr(65305)
    )
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_tax_fw$,
  'new row for relation "trainers" violates check constraint "trainers_company_tax_id_rejects_pesel"',
  'fullwidth PESEL window rejected on company_tax_id'
);

SELECT throws_ok(
  $pesel_addr$
    UPDATE lpa.trainers
    SET company_address = concat('4405140135', '9')
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_addr$,
  'new row for relation "trainers" violates check constraint "trainers_company_address_rejects_pesel"',
  'ASCII PESEL window rejected on company_address'
);

SELECT is(
  (SELECT company_address FROM lpa.trainers WHERE id = (SELECT trainer_id FROM e01_signup_probe)),
  'ul. Testowa 1',
  'company_address unchanged after rejected PESEL update'
);

SELECT throws_ok(
  $pesel_addr_fw$
    UPDATE lpa.trainers
    SET company_address = translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(65296) || chr(65297) || chr(65298) || chr(65299) || chr(65300)
        || chr(65301) || chr(65302) || chr(65303) || chr(65304) || chr(65305)
    )
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_addr_fw$,
  'new row for relation "trainers" violates check constraint "trainers_company_address_rejects_pesel"',
  'fullwidth PESEL window rejected on company_address'
);

SELECT ok(
  lpa.profile_text_rejects_pesel(
    translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(1632) || chr(1633) || chr(1634) || chr(1635) || chr(1636)
        || chr(1637) || chr(1638) || chr(1639) || chr(1640) || chr(1641)
    )
  ) = false,
  'Arabic-Indic PESEL window fails profile_text_rejects_pesel'
);

SELECT is(
  lpa.fold_decimal_digits_to_ascii(
    translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(1632) || chr(1633) || chr(1634) || chr(1635) || chr(1636)
        || chr(1637) || chr(1638) || chr(1639) || chr(1640) || chr(1641)
    )
  ),
  concat('4405140135', '9'),
  'SQL fold_decimal_digits_to_ascii maps Arabic-Indic (TS/SQL parity fixture)'
);

SELECT throws_ok(
  $pesel_name_ar$
    UPDATE lpa.trainers
    SET company_name = translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(1632) || chr(1633) || chr(1634) || chr(1635) || chr(1636)
        || chr(1637) || chr(1638) || chr(1639) || chr(1640) || chr(1641)
    )
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_name_ar$,
  'new row for relation "trainers" violates check constraint "trainers_company_name_rejects_pesel"',
  'Arabic-Indic PESEL window rejected on company_name'
);

SELECT is(
  (SELECT company_name FROM lpa.trainers WHERE id = (SELECT trainer_id FROM e01_signup_probe)),
  'Safe Co',
  'company_name unchanged after rejected Arabic-Indic PESEL update'
);

SELECT throws_ok(
  $pesel_addr_deva$
    UPDATE lpa.trainers
    SET company_address = translate(
      concat('4405140135', '9'),
      '0123456789',
      chr(2406) || chr(2407) || chr(2408) || chr(2409) || chr(2410)
        || chr(2411) || chr(2412) || chr(2413) || chr(2414) || chr(2415)
    )
    WHERE id = (SELECT trainer_id FROM e01_signup_probe);
  $pesel_addr_deva$,
  'new row for relation "trainers" violates check constraint "trainers_company_address_rejects_pesel"',
  'Devanagari PESEL window rejected on company_address'
);

SELECT is(
  (SELECT company_address FROM lpa.trainers WHERE id = (SELECT trainer_id FROM e01_signup_probe)),
  'ul. Testowa 1',
  'company_address unchanged after rejected Devanagari PESEL update'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'trainers'
      AND cmd = 'UPDATE'
      AND policyname ILIKE '%company%'
  ),
  0,
  'no company-scoped trainer update policy (E01-REQ-42)'
);

-- BEGIN GENERATED unicode_nd_zeros (scripts/generate-unicode-nd-zeros.mjs)
CREATE TEMP TABLE IF NOT EXISTS generated_unicode_nd_zeros (zero_cp int NOT NULL);

TRUNCATE generated_unicode_nd_zeros;

INSERT INTO generated_unicode_nd_zeros (zero_cp)
SELECT unnest(ARRAY[
    1632, 1776, 1984, 2406, 2534, 2662, 2790, 2918, 3046, 3174,
    3302, 3430, 3558, 3664, 3792, 3872, 4160, 4240, 6112, 6160,
    6470, 6608, 6784, 6800, 6992, 7088, 7232, 7248, 42528, 43216,
    43264, 43472, 43504, 43600, 44016, 65296, 66720, 68912, 68928, 69734,
    69872, 69942, 70096, 70384, 70736, 70864, 71248, 71360, 71376, 71386,
    71472, 71904, 72016, 72688, 72784, 73040, 73120, 73184, 73552, 90416,
    92768, 92864, 93008, 93552, 118000, 120782, 120792, 120802, 120812, 120822,
    123200, 123632, 124144, 124401, 125264, 130032
]::int[]);

-- END GENERATED unicode_nd_zeros

CREATE OR REPLACE FUNCTION e01_test_nd_block_pesel_rejected(p_column text)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  rec record;
  pesel_nd text;
  ascii_run constant text := '0123456789';
  nd_run text;
  v_trainer_id uuid;
  before_val text;
  after_val text;
  i int;
BEGIN
  SELECT p.trainer_id INTO v_trainer_id FROM e01_signup_probe AS p;
  EXECUTE format('SELECT %I FROM lpa.trainers WHERE id = $1', p_column)
    INTO strict before_val USING v_trainer_id;

  FOR rec IN SELECT zero_cp FROM generated_unicode_nd_zeros ORDER BY zero_cp
  LOOP
    nd_run := '';
    FOR i IN 0..9 LOOP
      nd_run := nd_run || chr(rec.zero_cp + i);
    END LOOP;
    pesel_nd := translate(concat('4405140135', '9'), ascii_run, nd_run);
    BEGIN
      EXECUTE format('UPDATE lpa.trainers SET %I = $1 WHERE id = $2', p_column)
        USING pesel_nd, v_trainer_id;
      RAISE EXCEPTION 'expected check violation for column % zero %', p_column, rec.zero_cp;
    EXCEPTION
      WHEN check_violation THEN
        NULL;
    END;
    EXECUTE format('SELECT %I FROM lpa.trainers WHERE id = $1', p_column)
      INTO after_val USING v_trainer_id;
    IF after_val IS DISTINCT FROM before_val THEN
      RAISE EXCEPTION 'column % mutated after rejected update (zero %)', p_column, rec.zero_cp;
    END IF;
  END LOOP;
END;
$$;

SELECT lives_ok(
  $$ SELECT e01_test_nd_block_pesel_rejected('company_name') $$,
  'every Nd block: PESEL window rejected on company_name and value unchanged'
);

SELECT lives_ok(
  $$ SELECT e01_test_nd_block_pesel_rejected('company_address') $$,
  'every Nd block: PESEL window rejected on company_address and value unchanged'
);

SELECT lives_ok(
  $$ SELECT e01_test_nd_block_pesel_rejected('company_tax_id') $$,
  'every Nd block: PESEL window rejected on company_tax_id and stored NIP unchanged'
);

SELECT finish();
ROLLBACK;