BEGIN;
SELECT plan(12);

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

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname LIKE 'lpa_profile_photos_%'
      AND (
        coalesce(qual, '') LIKE '%storage.foldername(name)%'
        OR coalesce(with_check, '') LIKE '%storage.foldername(name)%'
      )
      AND (
        coalesce(qual, '') LIKE '%auth.uid()%'
        OR coalesce(with_check, '') LIKE '%auth.uid()%'
      )
  ) = 4,
  'profile photo policies scope to trainer folder prefix via auth.uid()'
);

SELECT ok(
  (
    SELECT allowed_mime_types
    FROM storage.buckets
    WHERE id = 'lpa-profile-photos'
  ) @> ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
  AND (
    SELECT cardinality(allowed_mime_types)
    FROM storage.buckets
    WHERE id = 'lpa-profile-photos'
  ) = 3,
  'profile photo bucket allows jpeg, png and webp only'
);

SELECT lives_ok($tap$
  CREATE TEMP TABLE e17_avatar_probe (
    admin_id uuid NOT NULL,
    trainer_id uuid NOT NULL
  ) ON COMMIT DROP;
  INSERT INTO e17_avatar_probe VALUES (gen_random_uuid(), gen_random_uuid());
$tap$, 'avatar admin guard fixtures');

GRANT SELECT ON e17_avatar_probe TO authenticated;

INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
SELECT admin_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e17-admin@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now()
FROM e17_avatar_probe
UNION ALL
SELECT trainer_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e17-trainer@example.com', 'unused', now(), '{}'::jsonb,
  jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
FROM e17_avatar_probe;

INSERT INTO lpa.user_roles (user_id, role)
SELECT admin_id, 'admin' FROM e17_avatar_probe;

ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
INSERT INTO lpa.trainers (id, first_name, last_name, activation_status)
SELECT p.trainer_id, 'E', 'T', 'active'::lpa.activation_status
FROM e17_avatar_probe p
WHERE NOT EXISTS (SELECT 1 FROM lpa.trainers t WHERE t.id = p.trainer_id);
UPDATE lpa.trainers
SET first_name = 'E', last_name = 'T', activation_status = 'active'::lpa.activation_status
WHERE id = (SELECT trainer_id FROM e17_avatar_probe);
ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', admin_id::text, 'role', 'authenticated')::text FROM e17_avatar_probe),
  true
);

SELECT throws_ok(
  $admin_avatar$
    UPDATE lpa.trainers
    SET avatar_object_key = 'other/avatar'
    WHERE id = (SELECT trainer_id FROM e17_avatar_probe);
  $admin_avatar$,
  'trainers: only the trainer may change avatar_object_key',
  'admin session cannot change another trainer avatar_object_key (W4)'
);

SELECT * FROM finish();
ROLLBACK;