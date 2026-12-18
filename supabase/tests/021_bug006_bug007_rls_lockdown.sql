BEGIN;
SELECT plan(20);

CREATE TEMP TABLE b21_ctx (
  trainer_id uuid,
  admin_id uuid,
  other_trainer_id uuid,
  other_report_id uuid,
  facility_id uuid,
  report_id uuid,
  workshop_id uuid,
  agreement_id uuid,
  rate_id uuid,
  report_month date,
  delivery_date date,
  child_count int,
  rate_grosz int,
  object_key text
);

GRANT SELECT ON b21_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    aid uuid := gen_random_uuid();
    other_uid uuid := gen_random_uuid();
    other_rep uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    ag uuid := gen_random_uuid();
    ar uuid := gen_random_uuid();
    obj_key text;
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    d date := m + 10;
    kids int := 2;
    unit_rate int := 175;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'b21-trainer@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      aid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'b21-admin@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now()
    );

    INSERT INTO lpa.user_roles (user_id, role) VALUES (aid, 'admin');
    INSERT INTO lpa.user_roles (user_id, role) VALUES (uid, 'admin');

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      other_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'b21-other-trainer@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, m, 15, m)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, email, voivodeship_code
    )
    VALUES (
      fac, uid, 'primary_school', 'Placówka B21', 'Miasto', '00-000', '123456789',
      'b21-fac@example.com', 'mazowieckie'
    );

    INSERT INTO lpa.agreements (id, code, name, valid)
    VALUES (ag, 'b21-licence-ag', 'B21 agreement', daterange('2020-01-01', NULL));

    INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
    VALUES (ar, ag, 'child', 'trainer_pays_foundation', unit_rate, daterange('2020-01-01', NULL));

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 1);

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', other_uid::text, 'role', 'authenticated')::text,
      true
    );

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (other_rep, other_uid, m, 'workshops', 'open', 1);

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state,
      organizer, own_pricing, children, version,
      teaching_periods, funding_source_code, group_count, classes, age_from, age_to, course_text
    )
    VALUES (
      ws, uid, fac, d, d, 'draft',
      'own', 'paid', kids, 1,
      2, 'school', 1, '3a', 8, 10, 'Opis pgTAP B21.'
    );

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
    VALUES (gen_random_uuid(), ws, uid, obj_key, 'application/pdf', 128, 'test.pdf', uid);

    DELETE FROM b21_ctx;
    INSERT INTO b21_ctx (
      trainer_id, admin_id, other_trainer_id, other_report_id, facility_id, report_id, workshop_id,
      agreement_id, rate_id, report_month, delivery_date, child_count, rate_grosz, object_key
    )
    VALUES (
      uid, aid, other_uid, other_rep, fac, rep, ws, ag, ar, m, d, kids, unit_rate, obj_key
    );
  END
  $do$;
$$, 'B21 RLS and immutability fixtures');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', other_trainer_id::text, 'role', 'authenticated')::text FROM b21_ctx),
  true
);

SELECT is(
  (SELECT count(*)::int FROM lpa.agreement_rates),
  0,
  'BUG-006: trainer JWT cannot SELECT agreement_rates'
);

SELECT is(
  (SELECT count(*)::int FROM lpa.agreements),
  0,
  'BUG-006: trainer JWT cannot SELECT agreements'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', admin_id::text, 'role', 'authenticated')::text FROM b21_ctx),
  true
);

SELECT ok(
  (SELECT count(*)::int FROM lpa.agreement_rates WHERE id = (SELECT rate_id FROM b21_ctx)) = 1,
  'BUG-006: admin JWT can SELECT agreement_rates'
);

SELECT ok(
  (SELECT count(*)::int FROM lpa.agreements WHERE id = (SELECT agreement_id FROM b21_ctx)) = 1,
  'BUG-006: admin JWT can SELECT agreements'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM b21_ctx),
  true
);

SELECT lives_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT report_id FROM b21_ctx),
      1,
      true
    );
  $$,
  'BUG-007: dual-role (admin+trainer) user can submit own monthly report'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM b21_ctx),
  true
);

SELECT throws_ok(
  $$
    UPDATE lpa.monthly_reports
    SET kind = 'zero'
    WHERE id = (SELECT report_id FROM b21_ctx)
      AND status = 'submitted';
  $$,
  'P0001',
  'monthly_reports: submitted reports are immutable',
  'BUG-007: dual-role user cannot mutate own submitted monthly report'
);

SELECT lives_ok(
  $$
    UPDATE lpa.monthly_reports
    SET kind = 'zero'
    WHERE id = (SELECT other_report_id FROM b21_ctx);
  $$,
  'BUG-007: dual-role user UPDATE on other trainer report is RLS no-op'
);

SELECT is(
  (SELECT kind FROM lpa.monthly_reports WHERE id = (SELECT other_report_id FROM b21_ctx)),
  'workshops',
  'BUG-007: dual-role user cannot mutate another trainer monthly report'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', admin_id::text, 'role', 'authenticated')::text FROM b21_ctx),
  true
);

SELECT lives_ok(
  $$
    UPDATE lpa.monthly_reports
    SET kind = 'zero'
    WHERE id = (SELECT report_id FROM b21_ctx)
      AND status = 'submitted';
  $$,
  'BUG-007: admin JWT UPDATE on submitted report does not raise (RLS no-op)'
);

SELECT is(
  (SELECT kind FROM lpa.monthly_reports WHERE id = (SELECT report_id FROM b21_ctx)),
  'workshops',
  'BUG-007: admin JWT UPDATE on submitted report leaves kind unchanged (RLS)'
);

SELECT throws_ok(
  $$
    DELETE FROM lpa.monthly_reports
    WHERE id = (SELECT report_id FROM b21_ctx);
  $$,
  '42501',
  NULL,
  'BUG-007: admin JWT DELETE on submitted report denied'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'lpa'
      AND c.relname = 'monthly_reports'
      AND p.polname = 'monthly_reports_all_admin'
  ) = 0,
  'BUG-007: monthly_reports_all_admin policy removed'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'lpa'
      AND c.relname = 'agreement_rates'
      AND p.polname = 'agreement_rates_select_admin'
  ) = 1,
  'BUG-006: agreement_rates_select_admin policy exists'
);

SELECT throws_ok(
  $$
    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state,
      organizer, own_pricing, children, version,
      teaching_periods, funding_source_code, group_count, classes, age_from, age_to, course_text
    )
    SELECT
      gen_random_uuid(),
      trainer_id,
      facility_id,
      delivery_date,
      delivery_date,
      'draft',
      'own',
      'paid',
      1,
      1,
      2,
      'school',
      1,
      '3a',
      8,
      10,
      'Admin insert blocked.'
    FROM b21_ctx;
  $$,
  'P0001',
  'workshops: submitted report month is immutable',
  'BUG-007: admin JWT INSERT workshop for submitted month rejected'
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET children = children + 1
  WHERE id = (SELECT workshop_id FROM b21_ctx);
  $$,
  'P0001',
  'workshops: submitted report month is immutable',
  'BUG-007: admin JWT UPDATE workshop for submitted month rejected'
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET
      report_month = ((SELECT report_month FROM b21_ctx) + interval '1 month')::date,
      delivery_date = (((SELECT report_month FROM b21_ctx) + interval '1 month')::date + 10),
      delivery_end_date = (((SELECT report_month FROM b21_ctx) + interval '1 month')::date + 10)
    WHERE id = (SELECT workshop_id FROM b21_ctx);
  $$,
  'P0001',
  'workshops: submitted report month is immutable',
  'BUG-007: admin JWT cannot detach workshop from submitted month by rewriting dates'
);

SELECT throws_ok(
  $$
    DELETE FROM lpa.workshops
    WHERE id = (SELECT workshop_id FROM b21_ctx);
  $$,
  'P0001',
  'workshops: submitted report month is immutable',
  'BUG-007: admin JWT DELETE workshop for submitted month rejected'
);

SELECT throws_ok(
  $$
    DELETE FROM lpa.workshop_documents
    WHERE workshop_id = (SELECT workshop_id FROM b21_ctx);
  $$,
  'P0001',
  'workshops: submitted report month is immutable',
  'BUG-007: admin JWT DELETE workshop_documents for submitted month rejected'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM b21_ctx),
  true
);

SELECT throws_ok(
  $$
    INSERT INTO lpa.workshop_documents (
      id, workshop_id, trainer_id, object_key, mime_type, size_bytes, original_name, created_by
    )
    SELECT
      gen_random_uuid(),
      workshop_id,
      trainer_id,
      object_key,
      'application/pdf',
      128,
      'blocked.pdf',
      trainer_id
    FROM b21_ctx;
  $$,
  'P0001',
  'workshops: submitted report month is immutable',
  'BUG-007: JWT INSERT workshop_documents for submitted month rejected'
);

SELECT * FROM finish();
ROLLBACK;