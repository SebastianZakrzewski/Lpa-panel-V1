BEGIN;
SELECT plan(46);

SELECT has_table('lpa', 'facility_kinds', 'facility_kinds exists (E08-02-REQ-01)');
SELECT has_table('lpa', 'voivodeships', 'voivodeships exists (E08-02-REQ-01)');
SELECT has_table('lpa', 'counties', 'counties exists (E08-02-REQ-01)');
SELECT has_table('lpa', 'funding_sources', 'funding_sources exists (E08-02-REQ-01)');

SELECT is(
  (SELECT count(*)::int FROM lpa.facility_kinds WHERE active = true),
  10,
  'ten active launch kinds seeded'
);

SELECT is(
  (SELECT count(*)::int FROM lpa.facility_kinds WHERE active = false AND code IN ('school', 'organization')),
  2,
  'two inactive legacy kinds seeded'
);

SELECT is(
  (SELECT count(*)::int FROM lpa.voivodeships),
  16,
  'sixteen voivodeships seeded'
);

-- County rows are seeded in E08-11; E08-02-REQ-07 is covered by tests/unit/e08-02-migration-sanity.test.ts on the migration file.

SELECT ok(
  has_table_privilege('authenticated', 'lpa.facility_kinds', 'SELECT'),
  'authenticated SELECT on facility_kinds'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.facility_kinds', 'INSERT'),
  'authenticated no INSERT on facility_kinds'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.facility_kinds', 'UPDATE'),
  'authenticated no UPDATE on facility_kinds'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.facility_kinds', 'DELETE'),
  'authenticated no DELETE on facility_kinds'
);

SELECT ok(
  has_table_privilege('authenticated', 'lpa.voivodeships', 'SELECT'),
  'authenticated SELECT on voivodeships'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.voivodeships', 'INSERT'),
  'authenticated no INSERT on voivodeships'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.voivodeships', 'UPDATE'),
  'authenticated no UPDATE on voivodeships'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.voivodeships', 'DELETE'),
  'authenticated no DELETE on voivodeships'
);

SELECT ok(
  has_table_privilege('authenticated', 'lpa.counties', 'SELECT'),
  'authenticated SELECT on counties'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.counties', 'INSERT'),
  'authenticated no INSERT on counties'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.counties', 'UPDATE'),
  'authenticated no UPDATE on counties'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.counties', 'DELETE'),
  'authenticated no DELETE on counties'
);

SELECT ok(
  has_table_privilege('authenticated', 'lpa.funding_sources', 'SELECT'),
  'authenticated SELECT on funding_sources'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.funding_sources', 'INSERT'),
  'authenticated no INSERT on funding_sources'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.funding_sources', 'UPDATE'),
  'authenticated no UPDATE on funding_sources'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'lpa.funding_sources', 'DELETE'),
  'authenticated no DELETE on funding_sources'
);

SELECT ok(
  has_table_privilege('lpa_backup_dump', 'lpa.facility_kinds', 'SELECT'),
  'lpa_backup_dump SELECT on facility_kinds'
);
SELECT ok(
  has_table_privilege('lpa_backup_dump', 'lpa.voivodeships', 'SELECT'),
  'lpa_backup_dump SELECT on voivodeships'
);
SELECT ok(
  has_table_privilege('lpa_backup_dump', 'lpa.counties', 'SELECT'),
  'lpa_backup_dump SELECT on counties'
);
SELECT ok(
  has_table_privilege('lpa_backup_dump', 'lpa.funding_sources', 'SELECT'),
  'lpa_backup_dump SELECT on funding_sources'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename IN ('facility_kinds', 'voivodeships', 'counties', 'funding_sources')
      AND cmd = 'SELECT'
  ),
  4,
  'one SELECT policy per dictionary table (E08-02-REQ-02)'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename IN ('facility_kinds', 'voivodeships', 'counties', 'funding_sources')
      AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  ),
  0,
  'no write policies on dictionary tables'
);

CREATE TEMP TABLE e08_ctx (
  complete_fac uuid,
  legacy_fac uuid,
  legacy_org_fac uuid,
  trainer uuid,
  decl_report uuid
);
GRANT SELECT ON e08_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fac_ok uuid := gen_random_uuid();
    fac_legacy uuid := gen_random_uuid();
    fac_legacy_org uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e08-complete@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );
    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );
    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, voivodeship_code
    )
    VALUES
      (fac_ok, uid, 'primary_school', 'Kompletna', 'Miasto', '00-000', 'mazowieckie'),
      (fac_legacy, uid, 'school', 'Legacy', 'Miasto', '00-000', 'mazowieckie'),
      (fac_legacy_org, uid, 'organization', 'Legacy org', 'Miasto', '00-000', 'mazowieckie');
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'zero', 'open', 1);
    DELETE FROM e08_ctx;
    INSERT INTO e08_ctx (complete_fac, legacy_fac, legacy_org_fac, trainer, decl_report)
    VALUES (fac_ok, fac_legacy, fac_legacy_org, uid, rep);
  END
  $do$;
$$, 'facility and declaration fixtures');

SELECT is(
  lpa.facility_is_complete((SELECT complete_fac FROM e08_ctx)),
  true,
  'five fields with active kind are complete (E08-02-REQ-05)'
);

SELECT is(
  lpa.facility_is_complete((SELECT legacy_fac FROM e08_ctx)),
  false,
  'legacy school kind is incomplete (E08-02-REQ-03, E08-02-REQ-05)'
);

SELECT is(
  lpa.facility_is_complete((SELECT legacy_org_fac FROM e08_ctx)),
  false,
  'legacy organization kind is incomplete (E08-02-REQ-03, E08-02-REQ-05)'
);

SELECT throws_ok($$
  UPDATE lpa.facilities SET name = '   ' WHERE id = (SELECT complete_fac FROM e08_ctx);
$$, 'new row for relation "facilities" violates check constraint "facilities_name_check"', 'blank name rejected at row (AD-95 name)');

UPDATE lpa.facilities SET city = NULL WHERE id = (SELECT complete_fac FROM e08_ctx);

SELECT is(
  lpa.facility_is_complete((SELECT complete_fac FROM e08_ctx)),
  false,
  'missing city is incomplete (E08-02-REQ-05)'
);

UPDATE lpa.facilities SET city = '   ' WHERE id = (SELECT complete_fac FROM e08_ctx);

SELECT is(
  lpa.facility_is_complete((SELECT complete_fac FROM e08_ctx)),
  false,
  'blank city is incomplete (E08-02-REQ-05)'
);

UPDATE lpa.facilities SET city = 'Miasto', postal_code = 'bad' WHERE id = (SELECT complete_fac FROM e08_ctx);

SELECT is(
  lpa.facility_is_complete((SELECT complete_fac FROM e08_ctx)),
  false,
  'invalid postal code is incomplete (E08-02-REQ-05)'
);

UPDATE lpa.facilities
SET postal_code = '00-000', city = 'Miasto', name = 'Kompletna'
WHERE id = (SELECT complete_fac FROM e08_ctx);

UPDATE lpa.facilities SET voivodeship_code = NULL WHERE id = (SELECT complete_fac FROM e08_ctx);

SELECT is(
  lpa.facility_is_complete((SELECT complete_fac FROM e08_ctx)),
  false,
  'missing voivodeship is incomplete (E08-02-REQ-05)'
);

UPDATE lpa.facilities SET voivodeship_code = 'mazowieckie' WHERE id = (SELECT complete_fac FROM e08_ctx);

SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer::text, 'role', 'authenticated')::text FROM e08_ctx),
  true
);
SET LOCAL role authenticated;

SELECT lives_ok($$
  UPDATE lpa.facilities
  SET contact_position = repeat('p', 200)
  WHERE id = (SELECT complete_fac FROM e08_ctx);
$$, 'contact_position at 200 is stored (E08-02-REQ-04)');

SELECT throws_ok($$
  UPDATE lpa.facilities
  SET contact_position = repeat('p', 201)
  WHERE id = (SELECT complete_fac FROM e08_ctx);
$$, 'new row for relation "facilities" violates check constraint "facilities_contact_position_length_check"', 'contact_position at 201 is rejected');

SELECT lives_ok($$
  UPDATE lpa.facilities
  SET rspo = repeat('r', 32)
  WHERE id = (SELECT complete_fac FROM e08_ctx);
$$, 'rspo at 32 is stored');

SELECT throws_ok($$
  UPDATE lpa.facilities
  SET rspo = repeat('r', 33)
  WHERE id = (SELECT complete_fac FROM e08_ctx);
$$, 'new row for relation "facilities" violates check constraint "facilities_rspo_length_check"', 'rspo at 33 is rejected');

SELECT lives_ok($$
  UPDATE lpa.facilities
  SET website = repeat('w', 500)
  WHERE id = (SELECT complete_fac FROM e08_ctx);
$$, 'website at 500 is stored');

SELECT throws_ok($$
  UPDATE lpa.facilities
  SET website = repeat('w', 501)
  WHERE id = (SELECT complete_fac FROM e08_ctx);
$$, 'new row for relation "facilities" violates check constraint "facilities_website_length_check"', 'website at 501 is rejected');

SELECT throws_ok($$
  UPDATE lpa.monthly_reports
  SET declaration_at = now()
  WHERE id = (SELECT decl_report FROM e08_ctx);
$$, 'monthly_reports: declaration columns require submit context', 'declaration UPDATE outside submit rejected (E08-02-REQ-06)');

SELECT throws_ok($$
  INSERT INTO lpa.monthly_reports (
    id, trainer_id, month, kind, status, version, declaration_at
  )
  VALUES (
    gen_random_uuid(),
    (SELECT trainer FROM e08_ctx),
    date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date + interval '1 month',
    'zero',
    'open',
    1,
    now()
  );
$$, 'monthly_reports: declaration columns require submit context', 'declaration INSERT outside submit rejected (E08-02-REQ-06)');

RESET role;

SELECT finish();
ROLLBACK;