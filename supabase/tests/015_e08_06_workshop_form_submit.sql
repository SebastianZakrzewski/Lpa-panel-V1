BEGIN;
SELECT plan(11);

CREATE TEMP TABLE e08_06_ctx (
  trainer uuid,
  facility uuid,
  report_id uuid,
  workshop_id uuid,
  month date
);
GRANT SELECT ON e08_06_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    d date := m + 9;
    rev jsonb;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e08-06-submit@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    INSERT INTO lpa.facilities (
      id, owner_trainer_id, kind, name, city, postal_code, voivodeship_code
    )
    VALUES (fac, uid, 'primary_school', 'Kompletna bez RSPO', 'Miasto', '00-000', 'mazowieckie');

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid, m, 'workshops', 'open', 1);

    INSERT INTO lpa.agreements (id, code, name, valid)
    VALUES (
      'a0000000-0000-4000-8000-00000000e815',
      'pgtap-e08-06-settlement',
      'pgTAP E08-06 settlement agreement',
      daterange('2020-01-01', NULL)
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
    VALUES (
      'a0000000-0000-4000-8000-00000000e816',
      'a0000000-0000-4000-8000-00000000e815',
      'hour',
      'foundation_pays_trainer',
      100,
      daterange('2020-01-01', NULL)
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO lpa.workshops (
      id, trainer_id, facility_id, delivery_date, delivery_end_date, state,
      organizer, children, teaching_periods,
      funding_source_code, group_count, classes, age_from, age_to, course_text, version
    )
    VALUES (
      ws, uid, fac, d, d, 'draft',
      'foundation', 3, 2,
      'school', 1, '3a', 8, 10, 'Opis pgTAP', 1
    );

    DELETE FROM e08_06_ctx;
    INSERT INTO e08_06_ctx (trainer, facility, report_id, workshop_id, month)
    VALUES (uid, fac, rep, ws, m);
  END
  $do$;
$$, 'E08-06 submit fixtures');

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT report_id FROM e08_06_ctx),
      1
    );
  $$,
  'declaration_required',
  'two-argument submit always fails (E08-06-REQ-10)'
);

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer::text, 'role', 'authenticated')::text FROM e08_06_ctx),
  true
);

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET co_trainer_text = '   '
    WHERE id = (SELECT workshop_id FROM e08_06_ctx);
  $$,
  '23514',
  NULL,
  'co_trainer_text rejects whitespace-only on draft workshop (E08-06 review)'
);

SELECT throws_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT report_id FROM e08_06_ctx),
      1,
      false
    );
  $$,
  'declaration_required',
  'p_declared false fails (E08-06-REQ-10)'
);

SELECT lives_ok(
  $$
    SELECT lpa.submit_monthly_report(
      (SELECT report_id FROM e08_06_ctx),
      1,
      true
    );
  $$,
  'p_declared true submits complete facility with optional nulls (E08-06-REQ-15)'
);

SELECT ok(
  (SELECT declaration_by IS NOT NULL AND declaration_at IS NOT NULL
   FROM lpa.monthly_reports WHERE id = (SELECT report_id FROM e08_06_ctx)),
  'submit stores declaration pair (E08-06-REQ-09)'
);

SELECT ok(
  (
    SELECT snapshot ? 'declarationAt'
      AND snapshot ? 'declarationBy'
      AND snapshot->'workshops'->0 ? 'fundingSourceCode'
      AND snapshot->'workshops'->0 ? 'courseText'
    FROM lpa.report_revisions
    WHERE report_id = (SELECT report_id FROM e08_06_ctx)
    ORDER BY revision DESC
    LIMIT 1
  ),
  'revision snapshot includes declaration and v2 workshop fields (E08-06-REQ-13)'
);

SELECT throws_ok(
  $$
    UPDATE lpa.monthly_reports
    SET declaration_at = now()
    WHERE id = (SELECT report_id FROM e08_06_ctx);
  $$,
  'monthly_reports: submitted reports are immutable',
  'direct declaration update blocked outside submit (E08-06-REQ-10)'
);

RESET role;

SELECT ok(
  (
    SELECT p.pronargs = 3
    FROM pg_proc p
    INNER JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'lpa'
      AND p.proname = 'submit_monthly_report'
      AND pg_get_function_identity_arguments(p.oid) = 'p_report_id uuid, p_version integer, p_declared boolean'
  ),
  'three-argument submit has no default on p_declared (E08-06-REQ-13)'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint c
    INNER JOIN pg_class rel ON rel.oid = c.conrelid
    INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'workshops'
      AND c.conname = 'workshops_co_trainer_text_check'
      AND pg_get_constraintdef(c.oid) LIKE '%btrim%'
  ),
  'co_trainer_text check rejects whitespace-only (E08-06 carry-over)'
);

SELECT is(
  lpa.facility_is_complete((SELECT facility FROM e08_06_ctx)),
  true,
  'facility with five fields and null optional fields still complete (E08-06-REQ-15)'
);

SELECT * FROM finish();
ROLLBACK;