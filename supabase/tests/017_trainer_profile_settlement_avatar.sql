BEGIN;
SELECT plan(8);

SELECT has_column('lpa', 'trainers', 'billing_email', 'billing_email exists');
SELECT has_column('lpa', 'trainers', 'settlement_kind', 'settlement_kind exists');
SELECT has_column('lpa', 'trainers', 'avatar_object_key', 'avatar_object_key exists');

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'trainers_settlement_invoice_company'
  ),
  'invoice settlement requires company name, NIP and address'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'trainers_settlement_contract_clears_company'
  ),
  'contract settlement does not force-null company columns (W3)'
);

SELECT ok(
  (
    SELECT public = false AND file_size_limit = 2097152
    FROM storage.buckets
    WHERE id = 'lpa-profile-photos'
  ),
  'profile photo bucket is private and limited to 2 MB'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname LIKE 'lpa_profile_photos_%'
  ),
  4,
  'owner can insert, select, update and delete their profile photo'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname LIKE 'lpa_profile_photos_%'
      AND roles::text NOT LIKE '%authenticated%'
  ),
  'profile photo policies target authenticated'
);

SELECT * FROM finish();
ROLLBACK;