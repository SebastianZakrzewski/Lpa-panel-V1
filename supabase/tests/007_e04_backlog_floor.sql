BEGIN;
SELECT plan(11);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    backlog date := DATE '2026-01-01';
    got lpa.monthly_reports%ROWTYPE;
    submitted lpa.monthly_reports%ROWTYPE;
  BEGIN
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES (
    uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'e04-backlog-zero@example.com', 'unused', now(), '{}'::jsonb,
    jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
  );

  UPDATE lpa.app_config
  SET reporting_start_month = DATE '2026-01-01', reporting_deadline_day = 5
  WHERE id = true;

  ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
  UPDATE lpa.trainers
  SET first_reporting_month = DATE '2026-04-01', activation_status = 'active'
  WHERE id = uid;
  IF NOT FOUND THEN
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month, company_name)
    VALUES (uid, 'T', 'Backlog', 'active', DATE '2026-04-01', 'Firma przykładowa');
  END IF;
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

  submitted := lpa.submit_monthly_report(got.id, got.version);
  IF submitted.status <> 'submitted' THEN
    RAISE EXCEPTION 'INV-8 backlog zero submit expected submitted status';
  END IF;

  PERFORM set_config('request.jwt.claims', '', true);
  END
  $do$;
$$, '2026 registrant choose_zero and submit for backlog 2026-01 succeed (INV-8)');

SELECT throws_ok($$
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
      'e04-backlog-2027@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month, company_name)
    VALUES (uid, 'T', 'TwentySeven', 'active', DATE '2027-03-01', 'Firma przykładowa');
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );
    PERFORM lpa.choose_zero_monthly_report(DATE '2026-01-01');
    PERFORM set_config('request.jwt.claims', '', true);
  END;
$$, 'P0001', '2027 registrant rejected for 2026-01');

SELECT throws_ok($$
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

    UPDATE lpa.app_config
    SET reporting_start_month = DATE '2026-06-01'
    WHERE id = true;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month, company_name)
    VALUES (uid, 'T', 'Config', 'active', DATE '2026-08-01', 'Firma przykładowa');
    ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );
    PERFORM lpa.choose_zero_monthly_report(DATE '2026-05-01');
    PERFORM set_config('request.jwt.claims', '', true);
  END;
$$, 'P0001', 'month before reporting_start_month still rejected');

CREATE TEMP TABLE e04_ctx (owner uuid NOT NULL, other uuid NOT NULL, report_id uuid NOT NULL, month date NOT NULL);
GRANT SELECT ON e04_ctx TO authenticated;

SELECT lives_ok($$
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

    UPDATE lpa.app_config SET reporting_start_month = DATE '2026-01-01' WHERE id = true;

    ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month, company_name)
    VALUES
      (owner, 'O', 'Wner', 'active', m, 'Firma przykładowa'),
      (other, 'O', 'Ther', 'active', m, 'Firma przykładowa');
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
  END;
$$, 'e04 floor non-owner fixture');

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
  $$ SELECT lpa.choose_zero_monthly_report((SELECT month FROM e04_ctx)); $$,
  'P0001',
  'non-owner choose_zero is uniform not_found'
);

SELECT throws_ok(
  $$ SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e04_ctx)); $$,
  'P0001',
  'non-owner switch to workshops is not_found'
);

SELECT lives_ok($$
  DO $do$
  DECLARE
    submitted lpa.monthly_reports%ROWTYPE;
  BEGIN
    PERFORM set_config(
      'request.jwt.claims',
      json_build_object(
        'sub',
        (SELECT owner::text FROM e04_ctx),
        'role',
        'authenticated'
      )::text,
      true
    );
    submitted := lpa.submit_monthly_report((SELECT report_id FROM e04_ctx), 1);
    IF submitted.status <> 'submitted' THEN
      RAISE EXCEPTION 'expected submitted';
    END IF;
    PERFORM set_config('request.jwt.claims', '', true);
  END;
$$, 'owner submits open zero report');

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
  $$ SELECT lpa.choose_zero_monthly_report((SELECT month FROM e04_ctx)); $$,
  'P0001',
  'choose_zero rejected when month already submitted'
);

SELECT throws_ok(
  $$ SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e04_ctx)); $$,
  'P0001',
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