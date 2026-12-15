BEGIN;
SELECT plan(15);

SELECT ok(
  EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'lpa_backup_dump'),
  'lpa_backup_dump role exists'
);

SELECT ok(
  (SELECT rolsuper FROM pg_roles WHERE rolname = 'lpa_backup_dump') IS FALSE,
  'lpa_backup_dump is not superuser'
);

SELECT ok(
  (SELECT rolbypassrls FROM pg_roles WHERE rolname = 'lpa_backup_dump') IS TRUE,
  'lpa_backup_dump has BYPASSRLS'
);

SELECT ok(
  has_schema_privilege('lpa_backup_dump', 'lpa', 'USAGE')
    AND NOT has_schema_privilege('lpa_backup_dump', 'auth', 'USAGE')
    AND NOT has_schema_privilege('lpa_backup_dump', 'storage', 'USAGE'),
  'lpa_backup_dump USAGE on lpa only'
);

SELECT ok(
  has_table_privilege('lpa_backup_dump', 'lpa.trainers', 'SELECT')
    AND NOT has_table_privilege('lpa_backup_dump', 'lpa.trainers', 'INSERT')
    AND NOT has_table_privilege('lpa_backup_dump', 'lpa.trainers', 'UPDATE')
    AND NOT has_table_privilege('lpa_backup_dump', 'lpa.trainers', 'DELETE')
    AND NOT has_table_privilege('lpa_backup_dump', 'lpa.trainers', 'TRUNCATE'),
  'lpa_backup_dump SELECT only on lpa.trainers'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'lpa_workshop_files_select_backup'
  ) = 1,
  'exactly one backup storage policy'
);

SELECT ok(
  (
    SELECT qual
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'lpa_workshop_files_select_backup'
  ) LIKE '%lpa-workshop-files%'
    AND (
      SELECT qual
      FROM pg_policies
      WHERE schemaname = 'storage'
        AND tablename = 'objects'
        AND policyname = 'lpa_workshop_files_select_backup'
    ) LIKE '%app_metadata%'
    AND (
      SELECT qual
      FROM pg_policies
      WHERE schemaname = 'storage'
        AND tablename = 'objects'
        AND policyname = 'lpa_workshop_files_select_backup'
    ) LIKE '%lpa_backup%',
  'backup policy uses bucket literal and lpa_backup app_metadata claim'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND qual LIKE '%lpa_backup%'
  ) = 1,
  'no extra storage policies reference lpa_backup'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND qual LIKE '%lpa_backup%'
      AND cmd <> 'SELECT'
  ),
  'backup principal has SELECT storage policy only'
);

SELECT lives_ok($tap$
  CREATE TEMP TABLE e05_storage_probe (
    owner_id uuid NOT NULL,
    other_id uuid NOT NULL,
    backup_id uuid NOT NULL,
    obj_id uuid NOT NULL
  ) ON COMMIT DROP;
  INSERT INTO e05_storage_probe
  VALUES (gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid());
$tap$, 'storage probe fixtures');

INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
SELECT owner_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e05-owner@example.com', 'unused', now(), '{}'::jsonb,
  jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
FROM e05_storage_probe
UNION ALL
SELECT other_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e05-other@example.com', 'unused', now(), '{}'::jsonb,
  jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
FROM e05_storage_probe
UNION ALL
SELECT backup_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'backup@example.com', 'unused', now(), '{"lpa_backup": true}'::jsonb,
  '{}'::jsonb, now(), now()
FROM e05_storage_probe;

INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
SELECT obj_id, 'lpa-workshop-files', owner_id::text || '/workshop-proof.pdf', owner_id,
  '{"mimetype":"application/pdf"}'::jsonb
FROM e05_storage_probe;

GRANT SELECT ON e05_storage_probe TO authenticated;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object(
    'sub', other_id::text, 'role', 'authenticated',
    'app_metadata', json_build_object('app', 'lpa')
  )::text FROM e05_storage_probe),
  true
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM storage.objects o
    JOIN e05_storage_probe p ON o.id = p.obj_id
  ),
  'trainer without backup claim cannot read another trainer object'
);

SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object(
    'sub', backup_id::text, 'role', 'authenticated',
    'app_metadata', json_build_object('lpa_backup', true)
  )::text FROM e05_storage_probe),
  true
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM storage.objects o
    JOIN e05_storage_probe p ON o.id = p.obj_id
  ),
  'backup app_metadata claim can SELECT workshop object'
);

SELECT lives_ok($tap$
DO $do$
BEGIN
  INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
  SELECT gen_random_uuid(), 'lpa-workshop-files',
    owner_id::text || '/evil-injected.pdf', backup_id, '{}'::jsonb
  FROM e05_storage_probe;
  RAISE EXCEPTION 'backup claim must not INSERT into another trainer prefix';
EXCEPTION
  WHEN insufficient_privilege THEN
    NULL;
  WHEN sqlstate '42501' THEN
    NULL;
END
$do$;
$tap$, 'backup claim cannot INSERT into another trainer prefix');

SELECT ok(
  NOT has_table_privilege('lpa_backup_dump', 'lpa.monthly_reports', 'INSERT')
    AND NOT has_table_privilege('lpa_backup_dump', 'lpa.monthly_reports', 'UPDATE')
    AND NOT has_table_privilege('lpa_backup_dump', 'lpa.monthly_reports', 'DELETE'),
  'lpa_backup_dump cannot write lpa.monthly_reports'
);

SELECT ok(
  (SELECT count(*)::int FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects') >= 4,
  'E03 owner policies remain alongside backup policy'
);

SELECT * FROM finish();
ROLLBACK;