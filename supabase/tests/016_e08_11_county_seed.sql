BEGIN;
SELECT plan(7);

SELECT is(
  (SELECT count(DISTINCT voivodeship_code)::int FROM lpa.counties),
  16,
  'counties exist for all sixteen voivodeships (E08-11-REQ-01, E08-11-REQ-02)'
);

SELECT is(
  (SELECT count(*)::int FROM lpa.counties),
  380,
  'three hundred eighty TERYT powiats seeded (E08-11-REQ-01)'
);

CREATE TEMP TABLE e08_11_ctx (complete_fac uuid, trainer uuid);
GRANT SELECT ON e08_11_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e08-11-county@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, voivodeship_code, county_code
    )
    VALUES (
      fac, uid, 'primary_school', 'Kompletna bez powiatu', 'Miasto', '00-000', 'mazowieckie', NULL
    );

    DELETE FROM e08_11_ctx;
    INSERT INTO e08_11_ctx (complete_fac, trainer) VALUES (fac, uid);
  END
  $do$;
$$, 'E08-11 county fixtures');

SELECT is(
  lpa.facility_is_complete((SELECT complete_fac FROM e08_11_ctx)),
  true,
  'null county stays complete when five fields set (E08-11-REQ-04)'
);

SELECT throws_ok($$
  UPDATE lpa.facilities
  SET county_code = 'krakowski'
  WHERE id = (SELECT complete_fac FROM e08_11_ctx);
$$, 'insert or update on table "facilities" violates foreign key constraint "facilities_county_fkey"', 'county from another voivodeship rejected (E08-11-REQ-02)');

SELECT lives_ok($$
  UPDATE lpa.facilities
  SET county_code = 'warszawa'
  WHERE id = (SELECT complete_fac FROM e08_11_ctx);
$$, 'county matching voivodeship is stored');

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'facilities_county_fkey'
      AND conrelid = 'lpa.facilities'::regclass
  ),
  'composite county FK already enforced (E08-11-REQ-02)'
);

SELECT * FROM finish();
ROLLBACK;