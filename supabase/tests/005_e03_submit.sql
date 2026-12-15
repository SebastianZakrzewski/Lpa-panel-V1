BEGIN;
SELECT plan(9);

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

CREATE TEMP TABLE e03_probe AS
SELECT
  'a0000001-0001-4001-8001-000000000001'::uuid AS trainer_a,
  'f0000001-0001-4001-8001-000000000001'::uuid AS facility_a;

INSERT INTO lpa.workshops (
  id, trainer_id, facility_id, delivery_date, delivery_end_date, state, organizer, children
)
SELECT
  'e0000001-0001-4001-8001-000000000001'::uuid,
  trainer_a,
  facility_a,
  date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date + 2,
  date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date + 2,
  'draft',
  'own',
  1
FROM e03_probe;

SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', 'a0000001-0001-4001-8001-000000000001',
    'role', 'authenticated'
  )::text,
  true
);
SET LOCAL role authenticated;

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET frozen_amount_grosz = 1
    WHERE id = 'e0000001-0001-4001-8001-000000000001'::uuid
  $$,
  'workshops: frozen columns are submit-only',
  'S1 trainer cannot update frozen_amount_grosz directly'
);

RESET role;

INSERT INTO lpa.user_roles (user_id, role)
VALUES ('a0000001-0001-4001-8001-000000000001'::uuid, 'admin'::lpa.app_role)
ON CONFLICT DO NOTHING;

SELECT set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', 'a0000001-0001-4001-8001-000000000001',
    'role', 'authenticated'
  )::text,
  true
);
SET LOCAL role authenticated;

SELECT throws_ok(
  $$
    UPDATE lpa.workshops
    SET agreement_rate_id = gen_random_uuid()
    WHERE id = 'e0000001-0001-4001-8001-000000000001'::uuid
  $$,
  'workshops: frozen columns are submit-only',
  'S1 admin JWT still blocked without submit_ctx'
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

SELECT finish();
ROLLBACK;