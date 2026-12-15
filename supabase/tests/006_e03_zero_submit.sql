BEGIN;
SELECT plan(5);

CREATE TEMP TABLE e03_zero_ctx (
  trainer uuid NOT NULL,
  month date NOT NULL,
  report_id uuid NOT NULL
);

GRANT SELECT ON e03_zero_ctx TO authenticated;

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    m date := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;
    got lpa.monthly_reports%ROWTYPE;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'e03-zero-submit@example.com', 'unused', now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
    );

    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', uid::text, 'role', 'authenticated')::text,
      true
    );

    got := lpa.choose_zero_monthly_report(m);
    IF got.kind <> 'zero' OR got.status <> 'open' THEN
      RAISE EXCEPTION 'choose_zero expected open zero row';
    END IF;

    DELETE FROM e03_zero_ctx;
    INSERT INTO e03_zero_ctx (trainer, month, report_id)
    VALUES (uid, m, got.id);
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

SELECT is(
  (SELECT status FROM lpa.submit_monthly_report(
    (SELECT report_id FROM e03_zero_ctx),
    1
  )),
  'submitted',
  'zero submit sets status submitted (E03-REQ-134)'
);

SELECT lpa.submit_monthly_report((SELECT report_id FROM e03_zero_ctx), 2);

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

SELECT finish();
ROLLBACK;