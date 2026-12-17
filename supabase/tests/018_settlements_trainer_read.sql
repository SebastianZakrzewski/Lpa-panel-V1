BEGIN;
SELECT plan(9);

CREATE TEMP TABLE e18_settlement_probe (
  trainer_a uuid NOT NULL,
  trainer_b uuid NOT NULL,
  item_a uuid NOT NULL
);

GRANT SELECT ON e18_settlement_probe TO authenticated;

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'settlement_items'
      AND policyname = 'settlement_items_select_owner'
      AND cmd = 'SELECT'
  ),
  'settlement_items_select_owner exists'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'settlement_item_versions'
      AND policyname = 'settlement_item_versions_select_owner'
      AND cmd = 'SELECT'
  ),
  'settlement_item_versions_select_owner exists'
);

SELECT ok(
  (
    SELECT qual::text LIKE '%trainer_id = auth.uid()%'
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'settlement_items'
      AND policyname = 'settlement_items_select_owner'
  ),
  'settlement_items_select_owner scopes to auth uid'
);

SELECT ok(
  (
    SELECT qual::text LIKE '%auth.uid()%'
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'settlement_item_versions'
      AND policyname = 'settlement_item_versions_select_owner'
  ),
  'settlement_item_versions_select_owner scopes via owned item'
);

SELECT lives_ok($$
  DO $do$
  DECLARE
    uid_a uuid := gen_random_uuid();
    uid_b uuid := gen_random_uuid();
    rep uuid := gen_random_uuid();
    ws uuid := gen_random_uuid();
    fac uuid := gen_random_uuid();
    item uuid := gen_random_uuid();
    ag uuid := gen_random_uuid();
    ar uuid := gen_random_uuid();
    m date := date_trunc('month', now())::date;
    d date := m + 14;
  BEGIN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES
      (uid_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e18-settle-a@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
      (uid_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'e18-settle-b@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now());

    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES
      (uid_a, 'A', 'Settle', 'active', m),
      (uid_b, 'B', 'Settle', 'active', m);

    INSERT INTO lpa.facilities (id, owner_trainer_id, kind, name, city)
    VALUES (fac, uid_a, 'school', 'Placówka pg 18', 'Miasto');

    ALTER TABLE lpa.monthly_reports DISABLE TRIGGER USER;
    ALTER TABLE lpa.workshops DISABLE TRIGGER USER;

    INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
    VALUES (rep, uid_a, m, 'workshops', 'submitted', 1);

    INSERT INTO lpa.workshops (
      id,
      trainer_id,
      facility_id,
      delivery_date,
      delivery_end_date,
      report_month,
      state,
      organizer,
      foundation_hours,
      version
    )
    VALUES (ws, uid_a, fac, d, d, m, 'submitted', 'foundation', 2, 1);

    ALTER TABLE lpa.monthly_reports ENABLE TRIGGER USER;
    ALTER TABLE lpa.workshops ENABLE TRIGGER USER;

    INSERT INTO lpa.agreements (id, code, name, valid)
    VALUES (ag, 'e18-pgtap-agreement', 'pgTAP agreement', daterange('2020-01-01', NULL));

    INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
    VALUES (ar, ag, 'hour', 'foundation_pays_trainer', 1, daterange('2020-01-01', NULL));

    ALTER TABLE lpa.settlement_items DISABLE TRIGGER USER;
    ALTER TABLE lpa.settlement_item_versions DISABLE TRIGGER USER;

    INSERT INTO lpa.settlement_items (id, report_id, workshop_id, trainer_id, status, current_version)
    VALUES (item, rep, ws, uid_a, 'eligible', 1);

    INSERT INTO lpa.settlement_item_versions (
      item_id, version, workshop_version, agreement_id, basis, direction, quantity, rate_grosz, amount_grosz
    )
    VALUES (item, 1, 1, ag, 'hour', 'foundation_pays_trainer', 1, 1, 1);

    ALTER TABLE lpa.settlement_items ENABLE TRIGGER USER;
    ALTER TABLE lpa.settlement_item_versions ENABLE TRIGGER USER;

    DELETE FROM e18_settlement_probe;
    INSERT INTO e18_settlement_probe (trainer_a, trainer_b, item_a)
    VALUES (uid_a, uid_b, item);
  END
  $do$;
$$, 'settlement trainer read fixtures');

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (
    SELECT json_build_object('sub', trainer_b::text, 'role', 'authenticated')::text
    FROM e18_settlement_probe
  ),
  true
);

SELECT is(
  (SELECT count(*)::int FROM lpa.settlement_items WHERE id = (SELECT item_a FROM e18_settlement_probe)),
  0,
  'trainer B cannot SELECT trainer A settlement item (FR-123, REQ-17-05)'
);

SELECT is(
  (SELECT count(*)::int
   FROM lpa.settlement_item_versions
   WHERE item_id = (SELECT item_a FROM e18_settlement_probe)),
  0,
  'trainer B cannot SELECT versions of trainer A item (REQ-17-06)'
);

SELECT set_config(
  'request.jwt.claims',
  (
    SELECT json_build_object('sub', trainer_a::text, 'role', 'authenticated')::text
    FROM e18_settlement_probe
  ),
  true
);

SELECT is(
  (SELECT count(*)::int FROM lpa.settlement_items WHERE trainer_id = (SELECT trainer_a FROM e18_settlement_probe)),
  1,
  'trainer A can SELECT own settlement item (positive control)'
);

SELECT is(
  (SELECT count(*)::int
   FROM lpa.settlement_item_versions v
   JOIN lpa.settlement_items i ON i.id = v.item_id
   WHERE i.trainer_id = (SELECT trainer_a FROM e18_settlement_probe)),
  1,
  'trainer A can SELECT own settlement item version (positive control)'
);

RESET role;

SELECT finish();
ROLLBACK;