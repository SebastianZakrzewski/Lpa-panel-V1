BEGIN;
SELECT plan(31);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint c
    INNER JOIN pg_class rel ON rel.oid = c.conrelid
    INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'monthly_reports'
      AND c.conname = 'monthly_reports_trainer_month_unique'
  ),
  'G6 monthly_reports_trainer_month_unique exists (R4)'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    INNER JOIN pg_class rel ON rel.oid = c.conrelid
    INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'workshop_documents'
      AND c.contype = 'u'
      AND pg_get_constraintdef(c.oid) LIKE '%workshop_id%'
  ),
  'G7 unique on workshop_documents absent (R5)'
);

SELECT ok(
  NOT has_function_privilege('public', 'lpa.submit_monthly_report(uuid, integer)', 'EXECUTE'),
  'PUBLIC cannot execute submit_monthly_report'
);

SELECT ok(
  NOT has_function_privilege('anon', 'lpa.submit_monthly_report(uuid, integer)', 'EXECUTE'),
  'anon cannot execute submit_monthly_report'
);

SELECT ok(
  has_function_privilege('authenticated', 'lpa.submit_monthly_report(uuid, integer)', 'EXECUTE'),
  'authenticated can execute submit_monthly_report'
);

SELECT ok(
  NOT has_function_privilege('public', 'lpa.licence_amount(uuid)', 'EXECUTE'),
  'PUBLIC cannot execute licence_amount'
);

SELECT ok(
  NOT has_function_privilege('anon', 'lpa.licence_amount(uuid)', 'EXECUTE'),
  'anon cannot execute licence_amount'
);

SELECT ok(
  NOT has_function_privilege('authenticated', 'lpa.licence_amount_internals(uuid)', 'EXECUTE'),
  'authenticated cannot execute licence_amount_internals (INV-5 boundary)'
);

CREATE TEMP TABLE e03_ctx (
  trainer_a uuid,
  trainer_b uuid,
  facility_complete uuid,
  facility_incomplete uuid,
  report_id uuid,
  workshop_id uuid,
  workshop_doc_id uuid,
  object_key text,
  report_month date,
  delivery_date date
);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid_a uuid := gen_random_uuid();
    uid_b uuid := gen_random_uuid();
    fac_ok uuid := gen_random_uuid();
    fac_bad uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    doc uuid := gen_random_uuid();
    obj_key text;
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    d date := m + 10;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES
      (uid_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e03-a@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
      (uid_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e03-b@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now());

    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES
      (uid_a, 'A', 'Test', 'active', m),
      (uid_b, 'B', 'Test', 'active', m);

    INSERT INTO lpa.user_roles (user_id, role) VALUES (uid_a, 'trainer'), (uid_b, 'trainer');

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, email
    )
    VALUES
      (fac_ok, uid_a, 'school', 'Placówka kompletna', 'Miasto', '00-000', '123456789', 'a@example.com'),
      (fac_bad, uid_a, 'organization', 'Placówka niekompletna', 'Miasto', NULL, NULL, NULL);

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid_a, m, 'workshops', 'open', 1);

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, own_pricing, children, version
    )
    VALUES (ws, uid_a, fac_ok, d, d, 'draft', 'own', 'unpaid', 2, 1);

    obj_key := uid_a::text || '/' || ws::text || '/' || gen_random_uuid()::text;

    INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
    VALUES (
      gen_random_uuid(),
      'lpa-workshop-files',
      obj_key,
      uid_a,
      jsonb_build_object('mimetype', 'application/pdf', 'size', '128')
    );

    INSERT INTO lpa.workshop_documents (
      id, workshop_id, trainer_id, object_key, mime_type, size_bytes, original_name, created_by
    )
    VALUES (doc, ws, uid_a, obj_key, 'application/pdf', 128, 'test.pdf', uid_a);

    DELETE FROM e03_ctx;
    INSERT INTO e03_ctx (
      trainer_a, trainer_b, facility_complete, facility_incomplete,
      report_id, workshop_id, workshop_doc_id, object_key, report_month, delivery_date
    )
    VALUES (uid_a, uid_b, fac_ok, fac_bad, rep, ws, doc, obj_key, m, d);
  END
  $do$;
$$, 'E03 submit fixtures with FK rows');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT lives_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT report_id FROM e03_ctx),
      1
    );
  $$,
  'submit_monthly_report succeeds with complete facility and document'
);

SELECT is(
  (SELECT status FROM lpa.monthly_reports WHERE id = (SELECT report_id FROM e03_ctx)),
  'submitted',
  'submit sets status submitted'
);

SELECT is(
  (
    SELECT frozen_amount_grosz
    FROM lpa.workshops
    WHERE id = (SELECT workshop_id FROM e03_ctx)
  ),
  NULL::integer,
  'own unpaid freeze amount stays null'
);

SELECT is(
  (
    SELECT lpa.submit_monthly_report((SELECT report_id FROM e03_ctx), 1).version
  ),
  (
    SELECT version FROM lpa.monthly_reports WHERE id = (SELECT report_id FROM e03_ctx)
  ),
  'AD-50 second submit returns submitted row with stale report version'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.report_revisions
    WHERE report_id = (SELECT report_id FROM e03_ctx)
  ),
  1,
  'AD-50 second submit writes no extra revision'
);

SELECT is(
  (
    SELECT lpa.submit_monthly_report((SELECT report_id FROM e03_ctx), 999).status
  ),
  'submitted',
  'stale report version on submitted row succeeds without write (S2 / AD-50)'
);

RESET role;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e03-open-stale@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES (uid, 'O', 'Test', 'active', m);
    INSERT INTO lpa.user_roles (user_id, role) VALUES (uid, 'trainer');
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 3);
  END
  $do$;
$$, 'open stale version fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object('sub', (SELECT trainer_a::text FROM e03_ctx), 'role', 'authenticated')::text,
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT id FROM lpa.monthly_reports WHERE status = 'open' AND version = 3 LIMIT 1),
      1
    );
  $$,
  'stale_version',
  'stale version on open monthly report fails'
);

RESET role;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_b::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report((SELECT report_id FROM e03_ctx), 1);
  $$,
  'not_found',
  'other trainer cannot submit report (INV-10 isolation)'
);

RESET role;

SELECT ok(
  (
    SELECT pg_get_function_result(p.oid) = 'integer'
    FROM pg_proc p
    INNER JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'lpa' AND p.proname = 'licence_amount'
    LIMIT 1
  ),
  'licence_amount returns integer only (never rate)'
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET frozen_amount_grosz = 1
    WHERE id = (SELECT workshop_id FROM e03_ctx)
  $$,
  'workshops: frozen columns are submit-only',
  'S1 trainer cannot update frozen_amount_grosz directly'
);

INSERT INTO lpa.user_roles (user_id, role)
SELECT trainer_a, 'admin'::lpa.app_role FROM e03_ctx
ON CONFLICT DO NOTHING;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET agreement_rate_id = gen_random_uuid()
    WHERE id = (SELECT workshop_id FROM e03_ctx)
  $$,
  'workshops: frozen columns are submit-only',
  'S1 admin JWT still blocked without submit_ctx'
);

RESET role;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    d date := m + 11;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e03-missing-doc@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES (uid, 'M', 'Test', 'active', m);
    INSERT INTO lpa.user_roles (user_id, role) VALUES (uid, 'trainer');
    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone
    )
    VALUES (fac, uid, 'school', 'Kompletna', 'Miasto', '00-000', '123');
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 1);
    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, own_pricing, children
    )
    VALUES (ws, uid, fac, d, d, 'draft', 'own', 'unpaid', 1);
  END
  $do$;
$$, 'missing document fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT trainer_id::text FROM lpa.monthly_reports WHERE id = (
      SELECT id FROM lpa.monthly_reports
      WHERE trainer_id IN (SELECT id FROM lpa.trainers WHERE first_name = 'M' AND last_name = 'Test')
      LIMIT 1
    )),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT id FROM lpa.monthly_reports mr
       INNER JOIN lpa.trainers t ON t.id = mr.trainer_id
       WHERE t.first_name = 'M' AND t.last_name = 'Test'
       LIMIT 1),
      1
    );
  $$,
  'missing_document',
  'INV-4 own delivery without document blocks submit'
);

RESET role;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    d date := m + 12;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e03-incomplete@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES (uid, 'I', 'Test', 'active', m);
    INSERT INTO lpa.user_roles (user_id, role) VALUES (uid, 'trainer');
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 1);
    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, children
    )
    VALUES (
      ws, uid, (SELECT facility_incomplete FROM e03_ctx), d, d, 'draft', 'foundation', 1
    );
  END
  $do$;
$$, 'incomplete facility fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT t.id::text FROM lpa.trainers t WHERE t.first_name = 'I' AND t.last_name = 'Test' LIMIT 1),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT mr.id FROM lpa.monthly_reports mr
       INNER JOIN lpa.trainers t ON t.id = mr.trainer_id
       WHERE t.first_name = 'I' LIMIT 1),
      1
    );
  $$,
  'incomplete_facility',
  'E02 incomplete facility blocks submit (INV-4 SQL)'
);

RESET role;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e03-zero@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES (uid, 'Z', 'Test', 'active', m);
    INSERT INTO lpa.user_roles (user_id, role) VALUES (uid, 'trainer');
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'zero', 'open', 1);
    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, children
    )
    VALUES (
      ws, uid, (SELECT facility_complete FROM e03_ctx), m + 13, m + 13, 'draft', 'foundation', 1
    );
  END
  $do$;
$$, 'zero report with workshop fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT t.id::text FROM lpa.trainers t WHERE t.first_name = 'Z' LIMIT 1),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT mr.id FROM lpa.monthly_reports mr
       INNER JOIN lpa.trainers t ON t.id = mr.trainer_id
       WHERE t.first_name = 'Z' LIMIT 1),
      1
    );
  $$,
  'zero_report_has_workshops',
  'zero report rule rejects workshops in month'
);

RESET role;

SELECT throws_ok(
  $$
    INSERT INTO lpa.workshop_documents (
      workshop_id, trainer_id, object_key, mime_type, size_bytes, original_name, created_by
    )
    SELECT
      workshop_id,
      trainer_a,
      trainer_a::text || '/extra.pdf',
      'application/pdf',
      10,
      'extra.pdf',
      trainer_a
    FROM e03_ctx;
  $$,
  'workshop_documents: only one document per workshop',
  'second document on same workshop rejected'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET delivery_date = delivery_date + interval '32 days'
    WHERE id = (SELECT workshop_id FROM e03_ctx);
  $$,
  'workshops: report month cannot change',
  'INV-11 report month cannot move across months'
);

RESET role;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid;
    ws uuid;
    old_key text;
    new_key text;
  BEGIN
    SELECT trainer_a, workshop_id, object_key INTO uid, ws, old_key FROM e03_ctx;
    new_key := uid::text || '/' || ws::text || '/' || gen_random_uuid()::text;
    INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
    VALUES (
      gen_random_uuid(),
      'lpa-workshop-files',
      new_key,
      uid,
      jsonb_build_object('mimetype', 'application/pdf', 'size', '200')
    );
    PERFORM lpa.replace_workshop_document(ws, new_key, 'application/pdf', 200, 'new.pdf');
    IF NOT EXISTS (
      SELECT 1 FROM lpa.workshop_documents d WHERE d.workshop_id = ws AND d.object_key = new_key
    ) THEN
      RAISE EXCEPTION 'replace did not swap row';
    END IF;
    IF EXISTS (
      SELECT 1 FROM lpa.workshop_documents d WHERE d.workshop_id = ws AND d.object_key = old_key
    ) THEN
      RAISE EXCEPTION 'replace left old key';
    END IF;
  END
  $do$;
$$, 'replace_workshop_document swaps atomically');

RESET role;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.licence_amount(gen_random_uuid());
  $$,
  'not_found',
  'licence_amount uniform not_found for missing workshop'
);

RESET role;

SELECT finish();
ROLLBACK;