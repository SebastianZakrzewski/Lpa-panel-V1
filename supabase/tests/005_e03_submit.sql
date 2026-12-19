BEGIN;
SELECT plan(43);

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
  has_function_privilege('authenticated', 'lpa.submit_monthly_report(uuid, integer, boolean)', 'EXECUTE'),
  'authenticated can execute submit_monthly_report (3-arg)'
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
  admin_user uuid,
  facility_complete uuid,
  facility_incomplete uuid,
  facility_b uuid,
  report_id uuid,
  workshop_id uuid,
  workshop_admin_target uuid,
  workshop_doc_id uuid,
  object_key text,
  report_month date,
  delivery_date date,
  open_stale_trainer uuid,
  open_stale_report uuid,
  missing_doc_trainer uuid,
  missing_doc_report uuid,
  incomplete_trainer uuid,
  incomplete_report uuid,
  zero_trainer uuid,
  zero_report uuid,
  replace_new_object_key text
);

GRANT SELECT ON e03_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid_a uuid := gen_random_uuid();
    uid_b uuid := gen_random_uuid();
    uid_admin uuid := gen_random_uuid();
    fac_ok uuid := gen_random_uuid();
    fac_bad uuid := gen_random_uuid();
    fac_b uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    ws_admin uuid := gen_random_uuid();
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
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
      (uid_admin, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e03-admin@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now());

    INSERT INTO lpa.user_roles (user_id, role) VALUES (uid_admin, 'admin');

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, m, 15, m)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.agreements (id, code, name, valid)
    VALUES (
      'a0000000-0000-4000-8000-00000000e301',
      'pgtap-e03-settlement',
      'pgTAP E03 settlement agreement',
      daterange('2020-01-01', NULL)
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
    VALUES
      (
        'a0000000-0000-4000-8000-00000000e311',
        'a0000000-0000-4000-8000-00000000e301',
        'child',
        'trainer_pays_foundation',
        100,
        daterange('2020-01-01', NULL)
      ),
      (
        'a0000000-0000-4000-8000-00000000e312',
        'a0000000-0000-4000-8000-00000000e301',
        'hour',
        'foundation_pays_trainer',
        100,
        daterange('2020-01-01', NULL)
      )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, email, voivodeship_code
    )
    VALUES
      (fac_ok, uid_a, 'primary_school', 'Placówka kompletna', 'Miasto', '00-000', '123456789', 'a@example.com', 'mazowieckie'),
      (fac_bad, uid_a, 'organization', 'Placówka niekompletna', 'Miasto', NULL, NULL, NULL, NULL),
      (fac_b, uid_b, 'primary_school', 'Placówka B', 'Miasto', '00-000', '987654321', 'b@example.com', 'mazowieckie');

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid_a::text, 'role', 'authenticated')::text,
      true
    );

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid_a, m, 'workshops', 'open', 1);

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, own_pricing, children, version
    )
    VALUES
      (ws, uid_a, fac_ok, d, d, 'draft', 'own', 'unpaid', 2, 1),
      (ws_admin, uid_a, fac_ok, d + 1, d + 1, 'draft', 'own', 'unpaid', 1, 1);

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
      trainer_a, trainer_b, admin_user, facility_complete, facility_incomplete, facility_b,
      report_id, workshop_id, workshop_admin_target, workshop_doc_id, object_key, report_month, delivery_date
    )
    VALUES (
      uid_a, uid_b, uid_admin, fac_ok, fac_bad, fac_b,
      rep, ws, ws_admin, doc, obj_key, m, d
    );
  END
  $do$;
$$, 'E03 submit fixtures with FK rows');

SELECT lives_ok(
  $$
    UPDATE lpa.workshops
    SET
      teaching_periods = COALESCE(teaching_periods, 2),
      funding_source_code = COALESCE(funding_source_code, 'school'),
      group_count = COALESCE(group_count, 1),
      classes = COALESCE(NULLIF(btrim(classes), ''), '3a'),
      age_from = COALESCE(age_from, 8),
      age_to = COALESCE(age_to, 10),
      course_text = COALESCE(NULLIF(btrim(course_text), ''), 'Opis pgTAP.')
    WHERE trainer_id = (SELECT trainer_a FROM e03_ctx);
  $$,
  'E08-06: v2 workshop columns for submit fixtures'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT lives_ok(
  $$
    UPDATE lpa.workshops
    SET children = 3
    WHERE id = (SELECT workshop_id FROM e03_ctx);
  $$,
  'same report month workshop re-save succeeds (R8 date_trunc guard)'
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET delivery_date = delivery_date + interval '32 days'
    WHERE id = (SELECT workshop_id FROM e03_ctx);
  $$,
  'workshops: report month cannot change',
  'trainer cannot move workshop across months (INV-11)'
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET delivery_end_date = delivery_end_date + interval '32 days'
    WHERE id = (SELECT workshop_id FROM e03_ctx);
  $$,
  'workshops: report month cannot change',
  'trainer cannot move only delivery_end_date across months (INV-11)'
);

RESET role;

DO $do$
DECLARE
  uid uuid;
  ws uuid;
  new_key text;
BEGIN
  SELECT trainer_a, workshop_id INTO uid, ws FROM e03_ctx;
  new_key := uid::text || '/' || ws::text || '/' || gen_random_uuid()::text;
  INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
  VALUES (
    gen_random_uuid(),
    'lpa-workshop-files',
    new_key,
    uid,
    jsonb_build_object('mimetype', 'application/pdf', 'size', '200')
  );
  UPDATE e03_ctx SET replace_new_object_key = new_key;
END
$do$;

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
    SELECT trainer_a, workshop_id, object_key, replace_new_object_key
    INTO uid, ws, old_key, new_key
    FROM e03_ctx;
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
$$, 'replace_workshop_document swaps atomically on open workshop');

RESET role;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', admin_user::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT lives_ok(
  $$
    UPDATE lpa.workshops
    SET delivery_date = delivery_date + interval '32 days',
        delivery_end_date = delivery_end_date + interval '32 days'
    WHERE id = (SELECT workshop_admin_target FROM e03_ctx);
  $$,
  'admin may move workshop delivery across months (R8 admin bypass)'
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
    SET frozen_amount_grosz = 1
    WHERE id = (SELECT workshop_id FROM e03_ctx);
  $$,
  'workshops: frozen columns are submit-only',
  'S1 trainer cannot update frozen_amount_grosz on draft row'
);

RESET role;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', admin_user::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET agreement_rate_id = gen_random_uuid()
    WHERE id = (SELECT workshop_id FROM e03_ctx)
  $$,
  'workshops: frozen columns are submit-only',
  'S1 admin JWT still blocked without submit_ctx on draft row'
);

RESET role;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text FROM e03_ctx),
  true
);

SELECT ok(
  has_function_privilege('authenticated', 'lpa.licence_amount(uuid)', 'EXECUTE')
    AND has_function_privilege(
      'authenticated',
      'lpa.replace_workshop_document(uuid, text, text, bigint, text)',
      'EXECUTE'
    )
    AND has_function_privilege('authenticated', 'lpa.submit_monthly_report(uuid, integer, boolean)', 'EXECUTE'),
  'INV-6 panel submit RPCs are EXECUTE-granted to authenticated'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_proc p
    INNER JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'lpa'
      AND p.prokind = 'f'
      AND has_function_privilege('authenticated', p.oid, 'EXECUTE')
      AND p.proname ~ '(^accept_|^return_|unsubmit|reopen)'
  ),
  'INV-6 no accept/return/unsubmit/reopen RPC EXECUTE for authenticated'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_proc p
    INNER JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'lpa'
      AND p.prokind = 'f'
      AND has_function_privilege('authenticated', p.oid, 'EXECUTE')
      AND pg_get_function_result(p.oid) = 'lpa.monthly_reports'
  ) = 3,
  'INV-6 only submit and zero-choice RPCs return monthly_reports to authenticated'
);

SELECT lives_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT report_id FROM e03_ctx),
      1,
      true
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
  (SELECT count(*)::int FROM lpa.settlement_items WHERE workshop_id = (SELECT workshop_id FROM e03_ctx)),
  1,
  'BUG-017 submit creates settlement item for own unpaid workshop'
);

SELECT is(
  (
    SELECT v.amount_grosz
    FROM lpa.settlement_item_versions v
    INNER JOIN lpa.settlement_items si ON si.id = v.item_id
    WHERE si.workshop_id = (SELECT workshop_id FROM e03_ctx)
      AND v.version = si.current_version
  ),
  0,
  'BUG-017 own unpaid settlement version amount is zero'
);

SELECT is(
  (
    SELECT (lpa.submit_monthly_report((SELECT report_id FROM e03_ctx), 1, true)).version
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
    SELECT (lpa.submit_monthly_report((SELECT report_id FROM e03_ctx), 999, true)).status
  ),
  'submitted',
  'stale report version on submitted row succeeds without write (S2 / AD-50)'
);

SELECT throws_ok(
  $$
    SELECT lpa.choose_zero_monthly_report((SELECT report_month FROM e03_ctx));
  $$,
  'not_found',
  'INV-6 choose_zero cannot change submitted monthly report'
);

SELECT throws_ok(
  $$
    SELECT lpa.switch_monthly_report_to_workshops((SELECT report_id FROM e03_ctx));
  $$,
  'not_found',
  'INV-6 switch cannot change submitted monthly report'
);

SELECT throws_ok(
  $$
    UPDATE lpa.monthly_reports
    SET status = 'open'
    WHERE id = (SELECT report_id FROM e03_ctx);
  $$,
  'monthly_reports: submitted reports are immutable',
  'INV-6 trainer cannot reopen submitted report via direct update'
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
    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 3);
    UPDATE e03_ctx SET open_stale_trainer = uid, open_stale_report = rep;
  END
  $do$;
$$, 'open stale version fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT open_stale_trainer::text FROM e03_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT open_stale_report FROM e03_ctx),
      1,
      true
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
    SELECT lpa.submit_monthly_report((SELECT report_id FROM e03_ctx), 1, true);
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
    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, voivodeship_code
    )
    VALUES (fac, uid, 'primary_school', 'Kompletna', 'Miasto', '00-000', '123', 'mazowieckie');
    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 1);
    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, own_pricing, children
    )
    VALUES (ws, uid, fac, d, d, 'draft', 'own', 'unpaid', 1);
    UPDATE e03_ctx
    SET missing_doc_trainer = uid, missing_doc_report = rep;
  END
  $do$;
$$, 'missing document fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT missing_doc_trainer::text FROM e03_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET
      teaching_periods = 2,
      funding_source_code = 'school',
      group_count = 1,
      classes = '3a',
      age_from = 8,
      age_to = 10,
      course_text = 'Opis pgTAP.'
    WHERE trainer_id = (SELECT missing_doc_trainer FROM e03_ctx);

    SELECT lpa.submit_monthly_report(
      (SELECT missing_doc_report FROM e03_ctx),
      1,
      true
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
    fac_bad uuid := gen_random_uuid();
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
    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city
    )
    VALUES (fac_bad, uid, 'organization', 'Niekompletna', 'Miasto');
    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 1);
    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, children
    )
    VALUES (ws, uid, fac_bad, d, d, 'draft', 'foundation', 1);
    UPDATE e03_ctx
    SET incomplete_trainer = uid, incomplete_report = rep;
  END
  $do$;
$$, 'incomplete facility fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT incomplete_trainer::text FROM e03_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET
      teaching_periods = 2,
      funding_source_code = 'school',
      group_count = 1,
      classes = '3a',
      age_from = 8,
      age_to = 10,
      course_text = 'Opis pgTAP.'
    WHERE trainer_id = (SELECT incomplete_trainer FROM e03_ctx);

    SELECT lpa.submit_monthly_report(
      (SELECT incomplete_report FROM e03_ctx),
      1,
      true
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
    fac uuid := gen_random_uuid();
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
    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone
    )
    VALUES (fac, uid, 'school', 'Zero fac', 'Miasto', '00-000', '123');
    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );
    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'zero', 'open', 1);
    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, children
    )
    VALUES (ws, uid, fac, m + 13, m + 13, 'draft', 'foundation', 1);
    UPDATE e03_ctx
    SET zero_trainer = uid, zero_report = rep;
  END
  $do$;
$$, 'zero report with workshop fixture');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub',
    (SELECT zero_trainer::text FROM e03_ctx),
    'role',
    'authenticated'
  )::text,
  true
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT zero_report FROM e03_ctx),
      1,
      true
    );
  $$,
  'zero_report_has_workshops',
  'zero report rule rejects workshops in month'
);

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