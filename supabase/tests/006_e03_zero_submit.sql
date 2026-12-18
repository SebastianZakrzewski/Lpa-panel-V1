BEGIN;
SELECT plan(23);

CREATE TEMP TABLE e03_zero_ctx (
  trainer uuid NOT NULL,
  other_trainer uuid NOT NULL,
  month date NOT NULL,
  report_id uuid NOT NULL
);

GRANT SELECT ON e03_zero_ctx TO authenticated;

SELECT ok(
  NOT has_function_privilege('public', 'lpa.choose_zero_monthly_report(date)', 'EXECUTE'),
  'PUBLIC cannot execute choose_zero_monthly_report'
);

SELECT ok(
  NOT has_function_privilege('anon', 'lpa.choose_zero_monthly_report(date)', 'EXECUTE'),
  'anon cannot execute choose_zero_monthly_report'
);

SELECT ok(
  NOT has_function_privilege('public', 'lpa.switch_monthly_report_to_workshops(uuid)', 'EXECUTE'),
  'PUBLIC cannot execute switch_monthly_report_to_workshops'
);

SELECT ok(
  NOT has_function_privilege('anon', 'lpa.switch_monthly_report_to_workshops(uuid)', 'EXECUTE'),
  'anon cannot execute switch_monthly_report_to_workshops'
);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    other uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    got lpa.monthly_reports%ROWTYPE;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES
      (
        uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e03-zero-submit@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
      ),
      (
        other, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e03-zero-other@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
      );

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, m, 15, m)
    ON CONFLICT (id) DO NOTHING;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    got := lpa.choose_zero_monthly_report(m);
    IF got.kind <> 'zero' OR got.status <> 'open' THEN
      RAISE EXCEPTION 'choose_zero expected open zero row';
    END IF;

    PERFORM set_config('request.jwt.claims', '', true);
    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    UPDATE lpa.trainers
    SET first_reporting_month = (m + interval '1 month')::date
    WHERE id = other;
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    DELETE FROM e03_zero_ctx;
    INSERT INTO e03_zero_ctx (trainer, other_trainer, month, report_id)
    VALUES (uid, other, m, got.id);
  END
  $do$;
$$, 'choose_zero_monthly_report fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT trainer::text FROM e03_zero_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT lives_ok(
  $$
    SELECT set_config('lpa.zero_choice_ctx', 'on', true);
    UPDATE lpa.monthly_reports SET kind = 'workshops'
    WHERE id = (SELECT report_id FROM e03_zero_ctx);
    UPDATE lpa.monthly_reports SET kind = 'zero'
    WHERE id = (SELECT report_id FROM e03_zero_ctx);
  $$,
  'self-set GUC allows harmless kind-only change on open report'
);

SELECT lives_ok(
  $$
    SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e03_zero_ctx));
  $$,
  'switch_monthly_report_to_workshops on open zero report'
);

SELECT is(
  (SELECT kind FROM lpa.monthly_reports WHERE id = (SELECT report_id FROM e03_zero_ctx)),
  'workshops',
  'switch sets kind to workshops on open report'
);

SELECT lives_ok(
  $$
    SELECT lpa.choose_zero_monthly_report((SELECT month FROM e03_zero_ctx));
  $$,
  'choose_zero restores open zero after switch'
);

SELECT is(
  (SELECT kind FROM lpa.monthly_reports WHERE id = (SELECT report_id FROM e03_zero_ctx)),
  'zero',
  'choose_zero sets kind back to zero'
);

RESET role;

SELECT lives_ok($$
  DO $do$
  DECLARE
    fac uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    m date := (SELECT month FROM e03_zero_ctx);
    uid uuid := (SELECT trainer FROM e03_zero_ctx);
  BEGIN
    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, voivodeship_code
    )
    VALUES (fac, uid, 'primary_school', 'Zero draft fac', 'Miasto', '00-000', '123456789', 'mazowieckie');

    ALTER TABLE lpa.workshops DISABLE TRIGGER workshops_guard_state;

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, children
    )
    VALUES (ws, uid, fac, m + 5, m + 5, 'draft', 'own', 1);

    ALTER TABLE lpa.workshops ENABLE TRIGGER workshops_guard_state;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    BEGIN
      PERFORM lpa.choose_zero_monthly_report(m);
      RAISE EXCEPTION 'choose_zero should fail with draft workshop present';
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLERRM <> 'not_found' THEN
          RAISE;
        END IF;
    END;

    DELETE FROM lpa.workshops WHERE id = ws;
    DELETE FROM lpa.facilities WHERE id = fac;
  END
  $do$;
$$, 'choose_zero rejected when draft workshop exists in month');

SELECT lives_ok($$
  DO $do$
  DECLARE
    fac uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    m date := (SELECT month FROM e03_zero_ctx);
    uid uuid := (SELECT trainer FROM e03_zero_ctx);
  BEGIN
    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, voivodeship_code
    )
    VALUES (fac, uid, 'primary_school', 'Zero ws fac', 'Miasto', '00-000', '123456789', 'mazowieckie');

    ALTER TABLE lpa.workshops DISABLE TRIGGER workshops_guard_state;

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, children
    )
    VALUES (ws, uid, fac, m + 5, m + 5, 'submitted', 'own', 1);

    ALTER TABLE lpa.workshops ENABLE TRIGGER workshops_guard_state;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    BEGIN
      PERFORM lpa.choose_zero_monthly_report(m);
      RAISE EXCEPTION 'choose_zero should fail with workshop present';
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLERRM <> 'not_found' THEN
          RAISE;
        END IF;
    END;

    DELETE FROM lpa.workshops WHERE id = ws;
    DELETE FROM lpa.facilities WHERE id = fac;
  END
  $do$;
$$, 'choose_zero rejected when submitted workshop exists in month');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT trainer::text FROM e03_zero_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT is(
  (SELECT status FROM lpa.submit_monthly_report(
    (SELECT report_id FROM e03_zero_ctx),
    1,
    true
  )),
  'submitted',
  'zero submit sets status submitted (E03-REQ-134)'
);

SELECT lpa.submit_monthly_report((SELECT report_id FROM e03_zero_ctx), 2, true);

SELECT is(
  (SELECT kind FROM lpa.report_revisions
   WHERE report_id = (SELECT report_id FROM e03_zero_ctx)
   ORDER BY revision DESC LIMIT 1),
  'zero',
  'zero snapshot kind is zero (E03-REQ-134)'
);

SELECT is(
  (SELECT count(*)::int FROM lpa.report_revisions
   WHERE report_id = (SELECT report_id FROM e03_zero_ctx)),
  1,
  'AD-50 second submit writes no extra revision on zero report'
);

SELECT is(
  (SELECT count(*)::int FROM lpa.monthly_reports
   WHERE trainer_id = (SELECT trainer FROM e03_zero_ctx)
     AND month = (SELECT month FROM e03_zero_ctx)),
  1,
  'INV-10 one monthly_reports row per trainer and month'
);

SELECT throws_ok(
  $$
    SELECT set_config('lpa.zero_choice_ctx', 'on', true);
    UPDATE lpa.monthly_reports
    SET status = 'submitted'
    WHERE id = (SELECT report_id FROM e03_zero_ctx);
  $$,
  'monthly_reports: submitted reports are immutable',
  'self-set GUC cannot change status without submit_ctx'
);

SELECT throws_ok(
  $$
    SELECT set_config('lpa.zero_choice_ctx', 'on', true);
    UPDATE lpa.monthly_reports
    SET trainer_id = gen_random_uuid()
    WHERE id = (SELECT report_id FROM e03_zero_ctx);
  $$,
  'monthly_reports: trainer_id must match auth.uid()',
  'self-set GUC cannot change trainer_id'
);

SELECT throws_ok(
  $$
    SELECT set_config('lpa.zero_choice_ctx', 'on', true);
    UPDATE lpa.monthly_reports
    SET month = ((SELECT month FROM e03_zero_ctx) + interval '1 month')::date
    WHERE id = (SELECT report_id FROM e03_zero_ctx);
  $$,
  'monthly_reports: submitted reports are immutable',
  'self-set GUC cannot change month'
);

SELECT throws_ok(
  $$
    SELECT set_config('lpa.zero_choice_ctx', 'on', true);
    UPDATE lpa.monthly_reports
    SET version = version + 1
    WHERE id = (SELECT report_id FROM e03_zero_ctx);
  $$,
  'monthly_reports: submitted reports are immutable',
  'self-set GUC cannot change version on submitted row'
);

SELECT throws_ok(
  $$
    SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e03_zero_ctx));
  $$,
  'not_found',
  'switch rejected on submitted zero report'
);

SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT other_trainer::text FROM e03_zero_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.choose_zero_monthly_report((SELECT month FROM e03_zero_ctx));
  $$,
  'not_found',
  'non-owner choose_zero before first_reporting_month is uniform not_found'
);

SELECT throws_ok(
  $$
    SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e03_zero_ctx));
  $$,
  'not_found',
  'non-owner switch is uniform not_found'
);

SELECT finish();
ROLLBACK;