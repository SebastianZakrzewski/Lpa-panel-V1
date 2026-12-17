BEGIN;
SELECT plan(35);

SELECT ok(
  NOT has_function_privilege('public', 'lpa.provision_google_trainer()', 'EXECUTE'),
  'PUBLIC cannot execute provision_google_trainer'
);

SELECT ok(
  NOT has_function_privilege('anon', 'lpa.provision_google_trainer()', 'EXECUTE'),
  'anon cannot execute provision_google_trainer'
);

SELECT ok(
  has_function_privilege('authenticated', 'lpa.provision_google_trainer()', 'EXECUTE'),
  'authenticated can execute provision_google_trainer'
);

SELECT lives_ok($tap$
  CREATE TEMP TABLE e19_probe (
    google_new uuid NOT NULL,
    google_repeat uuid NOT NULL,
    lpa_trainer_google uuid NOT NULL,
    admin_google uuid NOT NULL,
    email_only uuid NOT NULL,
    google_no_names uuid NOT NULL,
    email_trainer_no_google uuid NOT NULL,
    google_orphan_trainer uuid NOT NULL
  ) ON COMMIT DROP;

  INSERT INTO e19_probe VALUES (
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid()
  );

  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  SELECT
    google_new,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-google-new@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    jsonb_build_object('given_name', 'Giv', 'family_name', 'Fam'),
    now(),
    now()
  FROM e19_probe
  UNION ALL
  SELECT
    google_repeat,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-google-repeat@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    jsonb_build_object('given_name', 'Rep', 'family_name', 'Eat'),
    now(),
    now()
  FROM e19_probe
  UNION ALL
  SELECT
    lpa_trainer_google,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-lpa-trainer@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel', 'given_name', 'Old', 'family_name', 'Name'),
    now(),
    now()
  FROM e19_probe
  UNION ALL
  SELECT
    admin_google,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-admin-google@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    jsonb_build_object('given_name', 'Adm', 'family_name', 'In'),
    now(),
    now()
  FROM e19_probe
  UNION ALL
  SELECT
    email_only,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-email-only@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  FROM e19_probe
  UNION ALL
  SELECT
    google_no_names,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-google-noname@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  FROM e19_probe
  UNION ALL
  SELECT
    email_trainer_no_google,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-email-trainer@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'),
    now(),
    now()
  FROM e19_probe
  UNION ALL
  SELECT
    google_orphan_trainer,
    '00000000-0000-0000-0000-000000000000'::uuid,
    'authenticated',
    'authenticated',
    'e19-google-orphan@example.com',
    'unused',
    now(),
    '{}'::jsonb,
    jsonb_build_object('given_name', 'Orp', 'family_name', 'Han'),
    now(),
    now()
  FROM e19_probe;

  INSERT INTO auth.identities (user_id, provider, provider_id, identity_data)
  SELECT google_new, 'google', google_new::text, '{}'::jsonb FROM e19_probe
  UNION ALL
  SELECT google_repeat, 'google', google_repeat::text, '{}'::jsonb FROM e19_probe
  UNION ALL
  SELECT lpa_trainer_google, 'google', lpa_trainer_google::text, '{}'::jsonb FROM e19_probe
  UNION ALL
  SELECT admin_google, 'google', admin_google::text, '{}'::jsonb FROM e19_probe
  UNION ALL
  SELECT google_no_names, 'google', google_no_names::text, '{}'::jsonb FROM e19_probe
  UNION ALL
  SELECT google_orphan_trainer, 'google', google_orphan_trainer::text, '{}'::jsonb FROM e19_probe;

  INSERT INTO auth.identities (user_id, provider, provider_id, identity_data)
  SELECT email_only, 'email', email_only::text, jsonb_build_object('email', 'e19-email-only@example.com')
  FROM e19_probe
  UNION ALL
  SELECT email_trainer_no_google, 'email', email_trainer_no_google::text,
    jsonb_build_object('email', 'e19-email-trainer@example.com')
  FROM e19_probe;

  INSERT INTO lpa.trainers (id, first_name, last_name, email, activation_status)
  SELECT google_orphan_trainer, 'Orp', 'Han', 'e19-google-orphan@example.com', 'inactive'::lpa.activation_status
  FROM e19_probe
  ON CONFLICT (id) DO NOTHING;

  DELETE FROM lpa.user_roles ur
  USING e19_probe p
  WHERE ur.user_id = p.google_orphan_trainer;

  INSERT INTO lpa.user_roles (user_id, role)
  SELECT admin_google, 'admin'::lpa.app_role FROM e19_probe;

  ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
  UPDATE lpa.trainers
  SET first_name = 'KeepA', last_name = 'KeepB'
  WHERE id = (SELECT lpa_trainer_google FROM e19_probe);

  UPDATE lpa.trainers
  SET first_name = 'EmailOnly', last_name = 'Trainer'
  WHERE id = (SELECT email_trainer_no_google FROM e19_probe);

  ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;
$tap$, 'provision_google_trainer fixtures');

GRANT SELECT ON e19_probe TO authenticated;

-- Case 1: new Google user → created
SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', google_new::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(
  lpa.provision_google_trainer(),
  'created',
  'new Google user receives created'
);

SELECT is(
  (SELECT t.first_name FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_new),
  'Giv',
  'created trainer first_name from given_name'
);

SELECT is(
  (SELECT t.last_name FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_new),
  'Fam',
  'created trainer last_name from family_name'
);

SELECT is(
  (SELECT t.email FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_new),
  'e19-google-new@example.com',
  'created trainer email from auth.users'
);

SELECT is(
  (SELECT t.activation_status::text FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_new),
  'active',
  'created trainer activation_status is active'
);

SELECT ok(
  (SELECT t.certification_verified FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_new),
  'created trainer certification_verified is true'
);

SELECT ok(
  (SELECT t.activated_at IS NOT NULL FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_new),
  'created trainer activated_at is set'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.user_roles ur
    INNER JOIN e19_probe p ON ur.user_id = p.google_new
    WHERE ur.role = 'trainer'
  ),
  1,
  'created trainer role row'
);

-- Case 2: second call → existing, data untouched
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', google_repeat::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(lpa.provision_google_trainer(), 'created', 'repeat fixture first call creates');
SELECT is(lpa.provision_google_trainer(), 'existing', 'repeat fixture second call is existing');

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.user_roles ur
    INNER JOIN e19_probe p ON ur.user_id = p.google_repeat
  ),
  1,
  'repeat user keeps a single role row'
);

RESET role;
ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
UPDATE lpa.trainers
SET first_name = 'Mutated'
WHERE id = (SELECT google_repeat FROM e19_probe);
ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', google_repeat::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(lpa.provision_google_trainer(), 'existing', 'third call still existing');

SELECT is(
  (SELECT t.first_name FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_repeat),
  'Mutated',
  'repeat user trainer row not reset by provision'
);

-- Case 3a: LPA trainer with linked Google → existing, preserved profile
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', lpa_trainer_google::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(
  lpa.provision_google_trainer(),
  'existing',
  'existing LPA trainer with Google stays existing'
);

SELECT is(
  (SELECT t.first_name FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.lpa_trainer_google),
  'KeepA',
  'existing LPA trainer first_name unchanged'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.user_roles ur
    INNER JOIN e19_probe p ON ur.user_id = p.lpa_trainer_google
  ),
  1,
  'existing LPA trainer does not gain extra roles'
);

-- Case 3b: admin with Google → existing, no trainer role
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', admin_google::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(
  lpa.provision_google_trainer(),
  'existing',
  'admin with Google identity stays existing'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.user_roles ur
    INNER JOIN e19_probe p ON ur.user_id = p.admin_google
  ),
  1,
  'admin keeps single role row'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM lpa.user_roles ur
    INNER JOIN e19_probe p ON ur.user_id = p.admin_google
    WHERE ur.role = 'trainer'
  ),
  'admin does not receive trainer role'
);

-- Case 4: non-Google user → ineligible
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', email_only::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(lpa.provision_google_trainer(), 'ineligible', 'email-only identity is ineligible');

SELECT ok(
  NOT EXISTS (SELECT 1 FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.email_only),
  'ineligible user creates no trainer row'
);

SELECT ok(
  NOT EXISTS (SELECT 1 FROM lpa.user_roles ur INNER JOIN e19_probe p ON ur.user_id = p.email_only),
  'ineligible user creates no user_roles row'
);

-- Case 5: Google user without name metadata → created with empty names
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', google_no_names::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(lpa.provision_google_trainer(), 'created', 'Google user without names still created');

SELECT is(
  (SELECT t.first_name FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_no_names),
  '',
  'missing given_name becomes empty first_name'
);

SELECT is(
  (SELECT t.last_name FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.google_no_names),
  '',
  'missing family_name becomes empty last_name'
);

-- Case 6: email/password trainer with role, no Google identity → ineligible
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', email_trainer_no_google::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(
  lpa.provision_google_trainer(),
  'ineligible',
  'email trainer without Google identity is ineligible'
);

SELECT is(
  (SELECT t.first_name FROM lpa.trainers t INNER JOIN e19_probe p ON t.id = p.email_trainer_no_google),
  'EmailOnly',
  'email trainer without Google ineligible keeps trainer first_name'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.user_roles ur
    INNER JOIN e19_probe p ON ur.user_id = p.email_trainer_no_google
    WHERE ur.role = 'trainer'
  ),
  1,
  'email trainer without Google keeps single trainer role'
);

-- Case 7: Google user with orphan trainers row, no user_roles → existing
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', google_orphan_trainer::text, 'role', 'authenticated')::text FROM e19_probe),
  true
);

SELECT is(
  lpa.provision_google_trainer(),
  'existing',
  'Google user with trainers row but no role is existing'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM lpa.user_roles ur
    INNER JOIN e19_probe p ON ur.user_id = p.google_orphan_trainer
  ),
  'orphan trainers row does not gain trainer role'
);

SELECT is(
  (
    SELECT t.activation_status::text
    FROM lpa.trainers t
    INNER JOIN e19_probe p ON t.id = p.google_orphan_trainer
  ),
  'inactive',
  'orphan trainers row activation_status untouched'
);

SELECT * FROM finish();
ROLLBACK;