BEGIN;
SELECT plan(17);

SELECT ok(
  EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'lpa_backup_dump'),
  'lpa_backup_dump role exists'
);

SELECT ok(
  (
    SELECT rolcanlogin
      AND rolbypassrls
      AND NOT rolsuper
      AND NOT rolcreatedb
      AND NOT rolcreaterole
      AND NOT rolinherit
    FROM pg_roles
    WHERE rolname = 'lpa_backup_dump'
  ),
  'lpa_backup_dump role flags (login, BYPASSRLS, not super/db/role/inherit)'
);

SELECT ok(
  COALESCE(
    (
      SELECT bool_and(has_table_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'SELECT'))
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'lpa'
        AND c.relkind = 'r'
    ),
    true
  ),
  'every lpa table: lpa_backup_dump has SELECT'
);

SELECT ok(
  COALESCE(
    (
      SELECT count(*)::int
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'lpa'
        AND c.relkind = 'r'
        AND (
          has_table_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'INSERT')
          OR has_table_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'UPDATE')
          OR has_table_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'DELETE')
          OR has_table_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'TRUNCATE')
          OR has_table_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'REFERENCES')
          OR has_table_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'TRIGGER')
        )
    ),
    0
  ) = 0,
  'every lpa table: no INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER for lpa_backup_dump'
);

SELECT ok(
  COALESCE(
    (
      SELECT bool_and(has_sequence_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'SELECT'))
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'lpa'
        AND c.relkind = 'S'
    ),
    true
  ),
  'every lpa sequence: lpa_backup_dump has SELECT'
);

SELECT ok(
  COALESCE(
    (
      SELECT count(*)::int
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'lpa'
        AND c.relkind = 'S'
        AND has_sequence_privilege('lpa_backup_dump', format('%I.%I', n.nspname, c.relname), 'UPDATE')
    ),
    0
  ) = 0,
  'every lpa sequence: no UPDATE for lpa_backup_dump'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_default_acl d
    JOIN pg_namespace n ON n.oid = d.defaclnamespace,
    LATERAL aclexplode(d.defaclacl) AS a
    WHERE n.nspname = 'lpa'
      AND d.defaclobjtype = 'r'
      AND a.grantee = 'lpa_backup_dump'::regrole
      AND a.privilege_type = 'SELECT'
  )
  AND EXISTS (
    SELECT 1
    FROM pg_default_acl d
    JOIN pg_namespace n ON n.oid = d.defaclnamespace,
    LATERAL aclexplode(d.defaclacl) AS a
    WHERE n.nspname = 'lpa'
      AND d.defaclobjtype = 'S'
      AND a.grantee = 'lpa_backup_dump'::regrole
      AND a.privilege_type = 'SELECT'
  ),
  'pg_default_acl grants lpa_backup_dump SELECT on lpa tables and sequences'
);

SELECT ok(
  has_schema_privilege('lpa_backup_dump', 'lpa', 'USAGE')
    AND NOT has_schema_privilege('lpa_backup_dump', 'auth', 'USAGE')
    AND NOT has_schema_privilege('lpa_backup_dump', 'storage', 'USAGE')
    AND NOT has_schema_privilege('lpa_backup_dump', 'lpa', 'CREATE'),
  'USAGE on lpa only; no USAGE on auth/storage; no CREATE on lpa'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_backup'
  ) = 1,
  'exactly one backup storage policy by name'
);

SELECT ok(
  (
    SELECT pg_get_expr(p.polqual, p.polrelid)
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_backup'
  ) = '((bucket_id = ''lpa-workshop-files''::text) AND (((auth.jwt() -> ''app_metadata''::text) ->> ''lpa_backup''::text) = ''true''::text))',
  'backup policy USING expression matches migration (pg_get_expr)'
);

SELECT ok(
  (
    SELECT p.polcmd = 'r'::"char"
      AND p.polroles = ARRAY[(SELECT oid FROM pg_roles WHERE rolname = 'authenticated')]::oid[]
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_backup'
  ),
  'backup policy is SELECT for authenticated only'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname <> 'lpa_workshop_files_select_backup'
      AND pg_get_expr(p.polqual, p.polrelid) =
        '((bucket_id = ''lpa-workshop-files''::text) AND (((auth.jwt() -> ''app_metadata''::text) ->> ''lpa_backup''::text) = ''true''::text))'
  ) = 0,
  'no other storage.objects policies share the backup USING expression'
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
  (SELECT count(*)::int FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects') >= 4,
  'E03 owner policies remain alongside backup policy'
);

SELECT * FROM finish();
ROLLBACK;