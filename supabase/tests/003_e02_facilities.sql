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
  ]::text[],
  'lpa.facilities policy names match baseline (architect decision 6)'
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
  EXISTS (
    SELECT 1
    FROM pg_indexes
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND indexname = 'facilities_owner_active_created_idx'
  ),
  'owner active created partial index exists (E02-REQ-89)'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_indexes
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND indexname = 'facilities_active_created_idx'
  ),
  'global active created partial index exists (E02-REQ-89)'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_constraint c
    INNER JOIN pg_class rel ON rel.oid = c.conrelid
    INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'lpa'
      AND rel.relname = 'facilities'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%profile_text_rejects_pesel%'
  ),
  0,
  'no digit-sequence CHECK on facilities (E02-REQ-57)'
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

SELECT ok(
  (
    SELECT pg_get_functiondef(p.oid) LIKE '%owner_trainer_id cannot be changed%'
    FROM pg_proc p
    INNER JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'lpa'
      AND p.proname = 'facilities_guard_owner'
  ),
  'facilities_guard_owner still locks owner_trainer_id only (E02-REQ-62)'
);

SELECT is(
  to_regprocedure('lpa.submit_monthly_report'::text) IS NULL,
  true,
  'submit_monthly_report not created in E02 (E02-REQ-77)'
);

SELECT finish();
ROLLBACK;