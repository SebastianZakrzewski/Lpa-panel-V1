-- E03.1: private workshop files bucket (AD-13).
-- Rollback: drop policies; delete from storage.buckets where id = 'lpa-workshop-files'.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'lpa-workshop-files',
  'lpa-workshop-files',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY lpa_workshop_files_insert_owner ON storage.objects
  AS PERMISSIVE FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'lpa-workshop-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY lpa_workshop_files_select_owner ON storage.objects
  AS PERMISSIVE FOR SELECT TO authenticated
  USING (
    bucket_id = 'lpa-workshop-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY lpa_workshop_files_delete_owner ON storage.objects
  AS PERMISSIVE FOR DELETE TO authenticated
  USING (
    bucket_id = 'lpa-workshop-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );