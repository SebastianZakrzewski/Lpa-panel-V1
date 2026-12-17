BEGIN;
SELECT plan(3);

SELECT is(
  (SELECT count(*)::int FROM pg_tables WHERE schemaname = 'lpa'),
  21,
  'schema lpa has 21 tables'
);

SELECT has_trigger(
  'auth',
  'users',
  'on_auth_user_created_lpa',
  'trigger on_auth_user_created_lpa exists on auth.users'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'lpa'
      AND c.relkind = 'r'
      AND NOT c.relrowsecurity
  ),
  'RLS is enabled on every lpa table'
);

SELECT * FROM finish();
ROLLBACK;