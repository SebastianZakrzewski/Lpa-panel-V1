BEGIN;
SELECT plan(4);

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

SELECT * FROM finish();
ROLLBACK;