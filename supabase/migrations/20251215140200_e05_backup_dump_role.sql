-- E05.2: read-only dump role (RLS bypass for schema lpa only) + Storage backup SELECT policy (app_metadata claim).
-- Rollback:
--   DROP POLICY IF EXISTS lpa_workshop_files_select_backup ON storage.objects;
--   DROP OWNED BY lpa_backup_dump;
--   DROP ROLE IF EXISTS lpa_backup_dump;

DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'lpa_backup_dump') THEN
    CREATE ROLE lpa_backup_dump
      LOGIN
      NOSUPERUSER
      NOCREATEDB
      NOCREATEROLE
      NOINHERIT
      BYPASSRLS;
  END IF;
END
$do$;

REVOKE ALL ON SCHEMA public FROM lpa_backup_dump;
REVOKE ALL ON SCHEMA lpa FROM lpa_backup_dump;
REVOKE ALL ON ALL TABLES IN SCHEMA lpa FROM lpa_backup_dump;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA lpa FROM lpa_backup_dump;

GRANT USAGE ON SCHEMA lpa TO lpa_backup_dump;

GRANT SELECT ON ALL TABLES IN SCHEMA lpa TO lpa_backup_dump;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA lpa TO lpa_backup_dump;

ALTER DEFAULT PRIVILEGES IN SCHEMA lpa
  GRANT SELECT ON TABLES TO lpa_backup_dump;
ALTER DEFAULT PRIVILEGES IN SCHEMA lpa
  GRANT SELECT ON SEQUENCES TO lpa_backup_dump;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA lpa FROM lpa_backup_dump;

CREATE POLICY lpa_workshop_files_select_backup ON storage.objects
  AS PERMISSIVE FOR SELECT TO authenticated
  USING (
    bucket_id = 'lpa-workshop-files'
    AND (auth.jwt() -> 'app_metadata' ->> 'lpa_backup') = 'true'
  );

-- Supabase Storage grants (required for RLS policies on storage.objects; mirrors hosted defaults).
GRANT SELECT, INSERT, UPDATE, DELETE ON storage.objects TO authenticated;
GRANT SELECT ON storage.buckets TO authenticated;