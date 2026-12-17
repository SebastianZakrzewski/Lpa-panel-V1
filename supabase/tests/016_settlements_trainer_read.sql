BEGIN;
SELECT plan(4);

SELECT policies_are(
  'lpa',
  'settlement_items',
  ARRAY[
    'settlement_items_select_admin',
    'settlement_items_select_owner'
  ]
);

SELECT policies_are(
  'lpa',
  'settlement_item_versions',
  ARRAY[
    'settlement_item_versions_select_admin',
    'settlement_item_versions_select_owner'
  ]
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