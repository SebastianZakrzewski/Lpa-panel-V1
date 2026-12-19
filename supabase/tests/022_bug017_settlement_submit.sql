BEGIN;
SELECT plan(13);

CREATE TEMP TABLE bug017_ctx (
  trainer_id uuid,
  other_trainer_id uuid,
  facility_id uuid,
  report_month date,
  delivery_date date,
  child_rate_grosz int,
  hour_rate_grosz int,
  report_unpaid uuid,
  workshop_unpaid uuid,
  report_paid uuid,
  workshop_paid uuid,
  report_kf uuid,
  workshop_kf uuid,
  report_zero uuid
);

GRANT SELECT ON bug017_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    other uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    rep_u uuid := gen_random_uuid();
    ws_u uuid := gen_random_uuid();
    rep_p uuid := gen_random_uuid();
    ws_p uuid := gen_random_uuid();
    rep_k uuid := gen_random_uuid();
    ws_k uuid := gen_random_uuid();
    rep_z uuid := gen_random_uuid();
    ag uuid := gen_random_uuid();
    ar_child uuid := gen_random_uuid();
    ar_hour uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    d date := m + 11;
    unit_child int := 150;
    unit_hour int := 200;
    obj_key text;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES
      (uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'bug017-trainer@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
      (other, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'bug017-other@example.com', 'unused', now(), '{}'::jsonb,
        jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now());

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, m, 15, m)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, email, voivodeship_code
    )
    VALUES (
      fac, uid, 'primary_school', 'Placówka BUG-017', 'Miasto', '00-000', '123456789',
      'bug017-fac@example.com', 'mazowieckie'
    );

    INSERT INTO lpa.agreements (id, code, name, valid)
    VALUES (ag, 'bug017-settlement-ag', 'BUG-017 settlement agreement', daterange('2020-01-01', NULL));

    INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
    VALUES
      (ar_child, ag, 'child', 'trainer_pays_foundation', unit_child, daterange('2020-01-01', NULL)),
      (ar_hour, ag, 'hour', 'foundation_pays_trainer', unit_hour, daterange('2020-01-01', NULL));

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES
      (rep_u, uid, m, 'workshops', 'open', 1),
      (rep_p, uid, m + interval '1 month', 'workshops', 'open', 1),
      (rep_k, uid, m + interval '2 months', 'workshops', 'open', 1),
      (rep_z, uid, m + interval '3 months', 'zero', 'open', 1);

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state,
      organizer, own_pricing, children, teaching_periods,
      funding_source_code, group_count, classes, age_from, age_to, course_text, version
    )
    VALUES
      (
        ws_u, uid, fac, d, d, 'draft',
        'own', 'unpaid', 3, 2,
        'school', 1, '3a', 8, 10, 'Opis own unpaid BUG-017.', 1
      ),
      (
        ws_p, uid, fac, (d + interval '1 month')::date, (d + interval '1 month')::date, 'draft',
        'own', 'paid', 4, 2,
        'school', 1, '3b', 9, 11, 'Opis own paid BUG-017.', 1
      ),
      (
        ws_k, uid, fac, (d + interval '2 months')::date, (d + interval '2 months')::date, 'draft',
        'foundation', NULL, 5, 3,
        'school', 1, '3c', 10, 12, 'Opis KF BUG-017.', 1
      );

    obj_key := uid::text || '/' || ws_u::text || '/' || gen_random_uuid()::text;
    INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
    VALUES (gen_random_uuid(), 'lpa-workshop-files', obj_key, uid, jsonb_build_object('mimetype', 'application/pdf', 'size', '128'));
    INSERT INTO lpa.workshop_documents (
      id, workshop_id, trainer_id, object_key, mime_type, size_bytes, original_name, created_by
    )
    VALUES (gen_random_uuid(), ws_u, uid, obj_key, 'application/pdf', 128, 'unpaid.pdf', uid);

    obj_key := uid::text || '/' || ws_p::text || '/' || gen_random_uuid()::text;
    INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
    VALUES (gen_random_uuid(), 'lpa-workshop-files', obj_key, uid, jsonb_build_object('mimetype', 'application/pdf', 'size', '128'));
    INSERT INTO lpa.workshop_documents (
      id, workshop_id, trainer_id, object_key, mime_type, size_bytes, original_name, created_by
    )
    VALUES (gen_random_uuid(), ws_p, uid, obj_key, 'application/pdf', 128, 'paid.pdf', uid);

    DELETE FROM bug017_ctx;
    INSERT INTO bug017_ctx (
      trainer_id, other_trainer_id, facility_id, report_month, delivery_date,
      child_rate_grosz, hour_rate_grosz,
      report_unpaid, workshop_unpaid, report_paid, workshop_paid, report_kf, workshop_kf, report_zero
    )
    VALUES (
      uid, other, fac, m, d, unit_child, unit_hour,
      rep_u, ws_u, rep_p, ws_p, rep_k, ws_k, rep_z
    );
  END
  $do$;
$$, 'BUG-017 settlement submit fixtures');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM bug017_ctx),
  true
);

SELECT lives_ok(
  $$
    SELECT lpa.submit_monthly_report((SELECT report_unpaid FROM bug017_ctx), 1, true);
    SELECT lpa.submit_monthly_report((SELECT report_paid FROM bug017_ctx), 1, true);
    SELECT lpa.submit_monthly_report((SELECT report_kf FROM bug017_ctx), 1, true);
    SELECT lpa.submit_monthly_report((SELECT report_zero FROM bug017_ctx), 1, true);
  $$,
  'BUG-017 submit succeeds for own unpaid, own paid, KF, and zero month'
);

SELECT is(
  (
    SELECT v.amount_grosz
    FROM lpa.settlement_item_versions v
    INNER JOIN lpa.settlement_items si ON si.id = v.item_id
    WHERE si.workshop_id = (SELECT workshop_unpaid FROM bug017_ctx)
      AND v.version = si.current_version
  ),
  0,
  'BUG-017 own unpaid settlement amount is zero'
);

SELECT is(
  (
    SELECT v.quantity
    FROM lpa.settlement_item_versions v
    INNER JOIN lpa.settlement_items si ON si.id = v.item_id
    WHERE si.workshop_id = (SELECT workshop_unpaid FROM bug017_ctx)
      AND v.version = si.current_version
  ),
  0,
  'BUG-017 own unpaid settlement quantity is zero'
);

SELECT is(
  (
    SELECT v.direction
    FROM lpa.settlement_item_versions v
    INNER JOIN lpa.settlement_items si ON si.id = v.item_id
    WHERE si.workshop_id = (SELECT workshop_paid FROM bug017_ctx)
      AND v.version = si.current_version
  ),
  'trainer_pays_foundation',
  'BUG-017 own paid settlement direction'
);

SELECT is(
  (
    SELECT v.amount_grosz
    FROM lpa.settlement_item_versions v
    INNER JOIN lpa.settlement_items si ON si.id = v.item_id
    WHERE si.workshop_id = (SELECT workshop_paid FROM bug017_ctx)
      AND v.version = si.current_version
  ),
  (SELECT 4 * child_rate_grosz FROM bug017_ctx),
  'BUG-017 own paid settlement amount matches frozen children times rate'
);

SELECT is(
  (
    SELECT v.direction
    FROM lpa.settlement_item_versions v
    INNER JOIN lpa.settlement_items si ON si.id = v.item_id
    WHERE si.workshop_id = (SELECT workshop_kf FROM bug017_ctx)
      AND v.version = si.current_version
  ),
  'foundation_pays_trainer',
  'BUG-017 KF settlement direction'
);

SELECT is(
  (
    SELECT v.amount_grosz
    FROM lpa.settlement_item_versions v
    INNER JOIN lpa.settlement_items si ON si.id = v.item_id
    WHERE si.workshop_id = (SELECT workshop_kf FROM bug017_ctx)
      AND v.version = si.current_version
  ),
  (SELECT 3 * hour_rate_grosz FROM bug017_ctx),
  'BUG-017 KF settlement amount uses teaching_periods times hour rate'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.settlement_items si
    WHERE si.report_id = (SELECT report_zero FROM bug017_ctx)
  ),
  0,
  'BUG-017 zero report creates no settlement items'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.settlement_items
    WHERE workshop_id IN (
      SELECT workshop_unpaid FROM bug017_ctx
      UNION ALL SELECT workshop_paid FROM bug017_ctx
      UNION ALL SELECT workshop_kf FROM bug017_ctx
    )
  ),
  3,
  'BUG-017 creates one settlement item per submitted workshop'
);

SELECT lives_ok(
  $$
    SELECT lpa.submit_monthly_report((SELECT report_unpaid FROM bug017_ctx), 2, true);
  $$,
  'BUG-017 idempotent re-submit on already submitted report succeeds'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.settlement_items
    WHERE workshop_id = (SELECT workshop_unpaid FROM bug017_ctx)
  ),
  1,
  'BUG-017 idempotent re-submit does not duplicate settlement items'
);

SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', other_trainer_id::text, 'role', 'authenticated')::text FROM bug017_ctx),
  true
);

SELECT is(
  (
    SELECT count(*)::int
    FROM lpa.settlement_items
    WHERE trainer_id = (SELECT trainer_id FROM bug017_ctx)
  ),
  0,
  'BUG-017 RLS hides trainer A settlement items from trainer B'
);

SELECT * FROM finish();
ROLLBACK;