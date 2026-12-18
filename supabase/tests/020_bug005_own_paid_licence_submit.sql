BEGIN;
SELECT plan(4);

CREATE TEMP TABLE bug005_ctx (
  trainer_id uuid,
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

GRANT SELECT ON bug005_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    ag uuid := gen_random_uuid();
    ar uuid := gen_random_uuid();
    obj_key text;
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    d date := m + 12;
    kids int := 4;
    unit_rate int := 250;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'bug005-own-paid@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
    VALUES (true, m, 15, m)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, phone, email, voivodeship_code
    )
    VALUES (
      fac, uid, 'primary_school', 'Placówka BUG-005', 'Miasto', '00-000', '123456789',
      'bug005-fac@example.com', 'mazowieckie'
    );

    INSERT INTO lpa.agreements (id, code, name, valid)
    VALUES (ag, 'bug005-licence-ag', 'BUG-005 agreement', daterange('2020-01-01', NULL));

    INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
    VALUES (ar, ag, 'child', 'trainer_pays_foundation', unit_rate, daterange('2020-01-01', NULL));

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 1);

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state,
      organizer, own_pricing, children, version,
      teaching_periods, funding_source_code, group_count, classes, age_from, age_to, course_text
    )
    VALUES (
      ws, uid, fac, d, d, 'draft',
      'own', 'paid', kids, 1,
      2, 'school', 1, '3a', 8, 10, 'Opis pgTAP BUG-005.'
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

    DELETE FROM bug005_ctx;
    INSERT INTO bug005_ctx (
      trainer_id, facility_id, report_id, workshop_id, agreement_id, rate_id,
      report_month, delivery_date, child_count, rate_grosz, object_key
    )
    VALUES (
      uid, fac, rep, ws, ag, ar, m, d, kids, unit_rate, obj_key
    );
  END
  $do$;
$$, 'BUG-005 own_paid submit fixtures');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM bug005_ctx),
  true
);

SELECT lives_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT report_id FROM bug005_ctx),
      1,
      true
    );
  $$,
  'submit_monthly_report succeeds for own_paid workshop (no 42702)'
);

SELECT is(
  (SELECT status FROM lpa.monthly_reports WHERE id = (SELECT report_id FROM bug005_ctx)),
  'submitted',
  'own_paid submit sets report status submitted'
);

SELECT is(
  (
    SELECT frozen_amount_grosz
    FROM lpa.workshops
    WHERE id = (SELECT workshop_id FROM bug005_ctx)
  ),
  (SELECT child_count * rate_grosz FROM bug005_ctx),
  'own_paid freeze amount matches children times rate_grosz'
);

SELECT is(
  (
    SELECT agreement_rate_id
    FROM lpa.workshops
    WHERE id = (SELECT workshop_id FROM bug005_ctx)
  ),
  (SELECT rate_id FROM bug005_ctx),
  'own_paid freeze agreement_rate_id matches licence rate row'
);

SELECT * FROM finish();
ROLLBACK;