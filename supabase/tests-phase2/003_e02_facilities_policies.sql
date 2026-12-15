-- Phase-2 only: do not run via `supabase test db` until cutover (E02-REQ-73, V-01).
BEGIN;
SELECT plan(2);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND policyname = 'facilities_update_admin'
  ),
  0,
  'phase 2: facilities_update_admin is removed'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'lpa'
      AND tablename = 'facilities'
      AND cmd = 'DELETE'
  ),
  0,
  'phase 2: no admin DELETE policy on facilities'
);

SELECT finish();
ROLLBACK;