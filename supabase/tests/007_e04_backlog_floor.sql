BEGIN;
SELECT plan(13);

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    backlog date := DATE '2026-01-01';
    got lpa.monthly_reports%ROWTYPE;
    submitted lpa.monthly_reports%ROWTYPE;
  BEGIN
    IF date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date < DATE '2026-01-01' THEN
      RETURN;
    END IF;

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e04-backlog-zero@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, DATE '2026-01-01', 5, DATE '2026-01-01')
    ON CONFLICT (id) DO UPDATE
    SET
      reporting_start_month = EXCLUDED.reporting_start_month,
      reporting_deadline_day = EXCLUDED.reporting_deadline_day,
      launch_at = EXCLUDED.launch_at;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    UPDATE lpa.trainers
    SET
      first_name = 'T',
      last_name = 'Backlog',
      activation_status = 'active',
      first_reporting_month = DATE '2026-04-01',
      company_name = 'Firma przykładowa'
    WHERE id = uid;
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    got := lpa.choose_zero_monthly_report(backlog);
    IF got.kind <> 'zero' OR got.status <> 'open' THEN
      RAISE EXCEPTION 'expected open zero for backlog month';
    END IF;

    submitted := lpa.submit_monthly_report(got.id, got.version, true);
    IF submitted.status <> 'submitted' THEN
      RAISE EXCEPTION 'INV-8 backlog zero submit expected submitted status';
    END IF;

    PERFORM set_config('request.jwt.claims', '', true);
  END
  $do$;
$tap$, '2026 registrant: backlog 2026-01 at obligation floor succeeds (INV-8)');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    warsaw_month date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    first_m date := DATE '2027-03-01';
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e04-2027-reject@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    UPDATE lpa.app_config SET reporting_start_month = DATE '2026-01-01' WHERE id = true;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    UPDATE lpa.trainers
    SET
      first_name = 'T',
      last_name = 'TwentySeven',
      activation_status = 'active',
      first_reporting_month = first_m,
      company_name = 'Firma przykładowa'
    WHERE id = uid;
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    BEGIN
      PERFORM lpa.choose_zero_monthly_report(DATE '2026-01-01');
      RAISE EXCEPTION 'choose_zero should fail for 2027 registrant on 2026 month';
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLERRM <> 'not_found' THEN
          RAISE;
        END IF;
    END;

    IF first_m <= warsaw_month THEN
      PERFORM lpa.choose_zero_monthly_report(first_m);
    END IF;

    PERFORM set_config('request.jwt.claims', '', true);
  END
  $do$;
$tap$, '2027 registrant: 2026 rejected; first_month allowed when not after Warsaw now');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    warsaw_month date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e04-config-gap@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    UPDATE lpa.app_config SET reporting_start_month = DATE '2027-06-01' WHERE id = true;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    UPDATE lpa.trainers
    SET
      first_name = 'T',
      last_name = 'ConfigGap',
      activation_status = 'active',
      first_reporting_month = DATE '2027-01-01',
      company_name = 'Firma przykładowa'
    WHERE id = uid;
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    BEGIN
      PERFORM lpa.choose_zero_monthly_report(DATE '2027-03-01');
      RAISE EXCEPTION 'choose_zero should fail between first_month and config_start';
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLERRM <> 'not_found' THEN
          RAISE;
        END IF;
    END;

    PERFORM set_config('request.jwt.claims', '', true);
  END
  $do$;
$tap$, '2027 registrant config_start > first_month rejects month between floor and config');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e04-before-config@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    UPDATE lpa.app_config SET reporting_start_month = DATE '2026-06-01' WHERE id = true;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    UPDATE lpa.trainers
    SET
      first_name = 'T',
      last_name = 'Config',
      activation_status = 'active',
      first_reporting_month = DATE '2026-08-01',
      company_name = 'Firma przykładowa'
    WHERE id = uid;
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    BEGIN
      PERFORM lpa.choose_zero_monthly_report(DATE '2026-05-01');
      RAISE EXCEPTION 'choose_zero should fail before reporting_start_month';
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLERRM <> 'not_found' THEN
          RAISE;
        END IF;
    END;

    PERFORM set_config('request.jwt.claims', '', true);
  END
  $do$;
$tap$, 'month before reporting_start_month still rejected');

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    doc uuid := gen_random_uuid();
    backlog date := DATE '2026-01-01';
    d date := DATE '2026-01-15';
    mr lpa.monthly_reports%ROWTYPE;
    submitted lpa.monthly_reports%ROWTYPE;
    obj_key text;
  BEGIN
    IF date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date < DATE '2026-01-01' THEN
      RETURN;
    END IF;

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e04-backlog-ws@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (
      true,
      timestamptz '2025-01-01 00:00:00+00',
      5,
      DATE '2026-01-01'
    )
    ON CONFLICT (id) DO UPDATE
    SET
      reporting_start_month = EXCLUDED.reporting_start_month,
      reporting_deadline_day = EXCLUDED.reporting_deadline_day,
      launch_at = EXCLUDED.launch_at;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    UPDATE lpa.trainers
    SET
      first_name = 'T',
      last_name = 'BacklogWs',
      activation_status = 'active',
      first_reporting_month = DATE '2026-04-01',
      company_name = 'Firma przykładowa'
    WHERE id = uid;
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, email, voivodeship_code
    )
    VALUES (fac, uid, 'primary_school', 'Placówka kompletna', 'Miasto', '00-000', '123456789', 'a@example.com', 'mazowieckie');

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    mr := lpa.choose_zero_monthly_report(backlog);
    mr := lpa.switch_monthly_report_to_workshops(mr.id);

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date,
      state, organizer, own_pricing, children, version
    )
    VALUES (ws, uid, fac, d, d, 'draft', 'own', 'unpaid', 2, 1);

    obj_key := uid::text || '/' || ws::text || '/' || gen_random_uuid()::text;
    INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
    VALUES (
      gen_random_uuid(),
      'lpa-workshop-files',
      obj_key,
      uid,
      jsonb_build_object('mimetype', 'application/pdf', 'size', '128')
    );

    INSERT INTO lpa.workshop_documents (
      id, workshop_id, trainer_id, object_key, mime_type, size_bytes, original_name, created_by
    )
    VALUES (doc, ws, uid, obj_key, 'application/pdf', 128, 'test.pdf', uid);

    UPDATE lpa.workshops
    SET
      teaching_periods = 2,
      funding_source_code = 'school',
      group_count = 1,
      classes = '3a',
      age_from = 8,
      age_to = 10,
      course_text = 'Opis pgTAP.'
    WHERE id = ws;

    INSERT INTO lpa.agreements (id, code, name, valid)
    VALUES (
      'a0000000-0000-4000-8000-00000000e401',
      'pgtap-e04-settlement',
      'pgTAP E04 settlement agreement',
      daterange('2020-01-01', NULL)
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
    VALUES (
      'a0000000-0000-4000-8000-00000000e411',
      'a0000000-0000-4000-8000-00000000e401',
      'child',
      'trainer_pays_foundation',
      100,
      daterange('2020-01-01', NULL)
    )
    ON CONFLICT (id) DO NOTHING;

    submitted := lpa.submit_monthly_report(mr.id, mr.version, true);
    IF submitted.status <> 'submitted' THEN
      RAISE EXCEPTION 'backlog workshop submit expected submitted';
    END IF;

    PERFORM set_config('request.jwt.claims', '', true);
  END
  $do$;
$tap$, '2026 registrant: backlog 2026-01 switch to workshops and submit succeeds');

CREATE TEMP TABLE e04_ctx (owner uuid NOT NULL, other uuid NOT NULL, report_id uuid NOT NULL, month date NOT NULL);
GRANT SELECT ON e04_ctx TO authenticated;

SELECT lives_ok($tap$
  DO $do$
  DECLARE
    owner uuid := gen_random_uuid();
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
        owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e04-owner@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
      ),
      (
        other, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e04-other@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
      );

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, m, 15, m)
    ON CONFLICT (id) DO UPDATE
    SET reporting_start_month = EXCLUDED.reporting_start_month,
        reporting_deadline_day = EXCLUDED.reporting_deadline_day,
        launch_at = EXCLUDED.launch_at;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    UPDATE lpa.trainers
    SET
      first_name = 'O',
      last_name = 'Wner',
      activation_status = 'active',
      first_reporting_month = m,
      company_name = 'Firma przykładowa'
    WHERE id = owner;
    UPDATE lpa.trainers
    SET
      first_name = 'O',
      last_name = 'Ther',
      activation_status = 'active',
      first_reporting_month = (m + interval '1 month')::date,
      company_name = 'Firma przykładowa'
    WHERE id = other;
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', owner::text, 'role', 'authenticated')::text,
      true
    );
    got := lpa.choose_zero_monthly_report(m);
    PERFORM set_config('request.jwt.claims', '', true);

    DELETE FROM e04_ctx;
    INSERT INTO e04_ctx (owner, other, report_id, month) VALUES (owner, other, got.id, m);
  END
  $do$;
$tap$, 'e04 floor non-owner fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT other::text FROM e04_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $tap$
    SELECT lpa.choose_zero_monthly_report((SELECT month FROM e04_ctx));
  $tap$,
  'not_found',
  'non-owner choose_zero is uniform not_found'
);

SELECT throws_ok(
  $tap$
    SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e04_ctx));
  $tap$,
  'not_found',
  'non-owner switch to workshops is not_found'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT owner::text FROM e04_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT is(
  (
    SELECT status
    FROM lpa.submit_monthly_report((SELECT report_id FROM e04_ctx), 1, true)
  ),
  'submitted',
  'owner submits open zero report'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT owner::text FROM e04_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $tap$
    SELECT lpa.choose_zero_monthly_report((SELECT month FROM e04_ctx));
  $tap$,
  'not_found',
  'choose_zero rejected when month already submitted'
);

SELECT throws_ok(
  $tap$
    SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e04_ctx));
  $tap$,
  'not_found',
  'switch rejected when month already submitted'
);

SELECT ok(
  NOT has_function_privilege('public', 'lpa.choose_zero_monthly_report(date)', 'EXECUTE'),
  'PUBLIC still cannot execute choose_zero after floor fix'
);

SELECT ok(
  has_function_privilege('authenticated', 'lpa.choose_zero_monthly_report(date)', 'EXECUTE'),
  'authenticated still can execute choose_zero after floor fix'
);

SELECT * FROM finish();
ROLLBACK;