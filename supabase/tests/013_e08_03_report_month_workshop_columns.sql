BEGIN;
SELECT plan(23);

CREATE TEMP TABLE e08_03_ctx (
  trainer uuid,
  facility uuid,
  report_month date
);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e08-03@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, m, 15, m)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, voivodeship_code
    )
    VALUES (fac, uid, 'primary_school', 'Placówka', 'Miasto', '00-000', 'mazowieckie');

    DELETE FROM e08_03_ctx;
    INSERT INTO e08_03_ctx (trainer, facility, report_month) VALUES (uid, fac, m);
  END
  $do$;
$$, 'E08-03 fixtures');

GRANT SELECT ON e08_03_ctx TO authenticated;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer::text, 'role', 'authenticated')::text FROM e08_03_ctx),
  true
);

SELECT lives_ok($$
  INSERT INTO lpa.workshops (
    id, trainer_id, facility_id, delivery_date, state, version
  )
  VALUES (
    gen_random_uuid(),
    (SELECT trainer FROM e08_03_ctx),
    (SELECT facility FROM e08_03_ctx),
    (SELECT report_month FROM e08_03_ctx) + 10,
    'draft',
    1
  );
$$, 'insert with delivery_date only fills report_month (E08-03-REQ-01, E08-03-REQ-02)');

SELECT is(
  (
    SELECT report_month
    FROM lpa.workshops
    WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
      AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10
  ),
  (SELECT report_month FROM e08_03_ctx),
  'report_month matches delivery_date month'
);

SELECT lives_ok($$
  INSERT INTO lpa.workshops (
    id, trainer_id, facility_id, report_month, delivery_date, delivery_end_date, state, version
  )
  VALUES (
    gen_random_uuid(),
    (SELECT trainer FROM e08_03_ctx),
    (SELECT facility FROM e08_03_ctx),
    (SELECT report_month FROM e08_03_ctx),
    NULL,
    NULL,
    'draft',
    1
  );
$$, 'insert with explicit month and null dates (E08-03-REQ-01, E08-03-REQ-02)');

SELECT throws_ok($$
  INSERT INTO lpa.workshops (
    id, trainer_id, facility_id, state, version
  )
  VALUES (
    gen_random_uuid(),
    (SELECT trainer FROM e08_03_ctx),
    (SELECT facility FROM e08_03_ctx),
    'draft',
    1
  );
$$, 'workshops: report_month or delivery_date required', 'insert without month or date fails (E08-03-REQ-03)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET report_month = report_month + interval '1 month'
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'workshops: report month cannot change', 'non-admin cannot change report_month (E08-03-REQ-03)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET delivery_date = (SELECT report_month FROM e08_03_ctx) + interval '40 days'
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'workshops: report month cannot change', 'date outside report_month rejected (E08-03-REQ-04)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET delivery_date = (SELECT report_month FROM e08_03_ctx) + 5,
      delivery_end_date = (SELECT report_month FROM e08_03_ctx) + 3
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date IS NULL;
$$, 'new row for relation "workshops" violates check constraint "workshops_delivery_end_after_start_check"',
 'end before start rejected (E08-03-REQ-04)');

SELECT lives_ok($$
  UPDATE lpa.workshops
  SET delivery_date = (SELECT report_month FROM e08_03_ctx) + 8,
      delivery_end_date = (SELECT report_month FROM e08_03_ctx) + 8
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date IS NULL;
$$, 'end equal to start succeeds (E08-03-REQ-04)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET organizer = 'own'::lpa.workshop_organizer,
      own_pricing = 'unpaid',
      foundation_order_number = 'ORD-1'
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'new row for relation "workshops" violates check constraint "workshops_foundation_order_number_check"',
 'order number with own organizer rejected (E08-03-REQ-05)');

SELECT lives_ok($$
  UPDATE lpa.workshops
  SET co_trainer_text = 'Jan Kowalski'
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'co_trainer_text stores (E08-03-REQ-09)');

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    INNER JOIN pg_class rel ON rel.oid = c.conrelid
    INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'workshops'
      AND c.contype = 'f'
      AND pg_get_constraintdef(c.oid) ILIKE '%co_trainer_text%'
  ),
  'co_trainer_text has no foreign key (E08-03-REQ-09)'
);

SELECT lives_ok($$
  UPDATE lpa.workshops
  SET organizer = 'foundation'::lpa.workshop_organizer,
      classes = repeat('c', 2000)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'classes at 2000 stored (E08-03-REQ-10)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET classes = repeat('c', 2001)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'new row for relation "workshops" violates check constraint "workshops_classes_check"',
 'classes at 2001 rejected (E08-03-REQ-10)');

SELECT lives_ok($$
  UPDATE lpa.workshops
  SET course_text = repeat('t', 2000)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'course_text at 2000 stored (E08-03-REQ-10)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET course_text = repeat('t', 2001)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'new row for relation "workshops" violates check constraint "workshops_course_text_check"',
 'course_text at 2001 rejected (E08-03-REQ-10)');

SELECT lives_ok($$
  UPDATE lpa.workshops
  SET foundation_order_number = repeat('o', 100)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'foundation_order_number at 100 with foundation (E08-03-REQ-10)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET foundation_order_number = repeat('o', 101)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'new row for relation "workshops" violates check constraint "workshops_foundation_order_number_check"',
 'foundation_order_number at 101 rejected (E08-03-REQ-10)');

SELECT lives_ok($$
  UPDATE lpa.workshops
  SET co_trainer_text = repeat('x', 200)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'co_trainer_text at 200 stored (E08-03-REQ-10)');

SELECT throws_ok($$
  UPDATE lpa.workshops
  SET co_trainer_text = repeat('x', 201)
  WHERE trainer_id = (SELECT trainer FROM e08_03_ctx)
    AND delivery_date = (SELECT report_month FROM e08_03_ctx) + 10;
$$, 'new row for relation "workshops" violates check constraint "workshops_co_trainer_text_check"',
 'co_trainer_text at 201 rejected (E08-03-REQ-10)');

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_indexes
    WHERE schemaname = 'lpa'
      AND tablename = 'workshops'
      AND indexname = 'workshops_facility_report_month_idx'
  ),
  'partial index on facility_id and report_month (E08-03-REQ-07)'
);

SELECT ok(
  pg_get_constraintdef(
    (
      SELECT c.oid
      FROM pg_constraint c
      INNER JOIN pg_class rel ON rel.oid = c.conrelid
      INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
      WHERE nsp.nspname = 'lpa'
        AND rel.relname = 'workshops'
        AND c.conname = 'workshops_teaching_periods_check'
    )
  ) LIKE '%>= 1%',
  'teaching_periods check tightened to null or >= 1 (E08-03-REQ-06)'
);

RESET role;

SELECT finish();
ROLLBACK;