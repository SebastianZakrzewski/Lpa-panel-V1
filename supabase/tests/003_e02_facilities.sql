BEGIN;
SELECT plan(13);

SELECT has_column(
  'lpa',
  'facilities',
  'postal_code',
  'postal_code column exists (E02-REQ-58)'
);

SELECT policies_are(
  'lpa',
  'facilities',
  ARRAY[
    'facilities_insert_active_trainer',
    'facilities_select_admin',
    'facilities_select_owner',
    'facilities_update_admin',
    'facilities_update_owner'
  ]
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND policyname = 'facilities_update_admin'
      AND cmd = 'UPDATE'
  ),
  'facilities_update_admin exists with UPDATE (E02-REQ-69)'
);

SELECT set_eq(
  ARRAY(
    SELECT policyname::text
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
    ORDER BY policyname
  ),
  ARRAY[
    'facilities_insert_active_trainer',
    'facilities_select_admin',
    'facilities_select_owner',
    'facilities_update_admin',
    'facilities_update_owner'
  ]::text[]
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND cmd IN ('DELETE', 'ALL')
  ),
  0,
  'no DELETE or ALL policy on facilities (E02-REQ-70 rescope)'
);

SELECT is(
  has_table_privilege('authenticated', 'lpa.facilities', 'DELETE'),
  false,
  'authenticated has no DELETE privilege on lpa.facilities'
);

SELECT ok(
  (
    SELECT indexdef ILIKE '%owner_trainer_id%'
      AND indexdef ILIKE '%created_at%'
      AND indexdef ILIKE '%id%'
      AND indexdef ILIKE '%archived_at IS NULL%'
    FROM pg_indexes
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND indexname = 'facilities_owner_active_created_idx'
  ),
  'owner partial index keys and archived_at predicate (E02-REQ-89)'
);

SELECT ok(
  (
    SELECT indexdef ILIKE '%created_at%'
      AND indexdef ILIKE '%id%'
      AND indexdef ILIKE '%archived_at IS NULL%'
      AND indexdef NOT ILIKE '%owner_trainer_id%'
    FROM pg_indexes
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND indexname = 'facilities_active_created_idx'
  ),
  'global partial index keys and archived_at predicate (E02-REQ-89)'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_constraint c
    INNER JOIN pg_class rel ON rel.oid = c.conrelid
    INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    INNER JOIN unnest(c.conkey) AS colnum(attnum) ON true
    INNER JOIN pg_attribute attr
      ON attr.attrelid = rel.oid
      AND attr.attnum = colnum.attnum
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'facilities'
      AND c.contype = 'c'
      AND attr.attname IN ('notes', 'contact_person', 'phone')
  ),
  0,
  'no CHECK constraint on notes, contact_person or phone columns (E02-REQ-57)'
);

SELECT is_empty(
  $$
    SELECT conname
    FROM pg_constraint c
    INNER JOIN pg_class rel ON rel.oid = c.conrelid
    INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'facilities'
      AND c.contype = 'u'
      AND pg_get_constraintdef(c.oid) ILIKE '%name%'
  $$,
  'no unique constraint on facility name (E02-REQ-79)'
);

SELECT hasnt_column(
  'lpa',
  'facilities',
  'is_complete',
  'is_complete column absent (E02-REQ-80)'
);

SELECT is(
  (
    SELECT md5(p.prosrc)
    FROM pg_proc p
    INNER JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'lpa'
      AND p.proname = 'facilities_guard_owner'
  ),
  '0f33e2b36db8b901a21a35d67f16258d',
  'facilities_guard_owner body unchanged vs baseline (E02-REQ-62)'
);

SELECT is(
  to_regprocedure('lpa.submit_monthly_report'::text) IS NULL,
  true,
  'submit_monthly_report not created in E02 (E02-REQ-77)'
);

SELECT finish();
ROLLBACK;