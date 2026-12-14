BEGIN;
SELECT plan(2);

-- Baseline tables and policies arrive with the owner's baseline pull (architecture spine).
SELECT has_schema('lpa', 'schema lpa exists for local CI and pgTAP');

SELECT ok(
  current_setting('server_version_num')::int >= 150000,
  'postgres server is available for pgTAP'
);

SELECT * FROM finish();
ROLLBACK;