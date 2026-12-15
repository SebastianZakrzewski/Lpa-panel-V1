-- E06.1 AD-87: admin SELECT on lpa-workshop-files only when linked report is submitted.
-- Rollback: DROP POLICY IF EXISTS lpa_workshop_files_select_admin_submitted ON storage.objects;

CREATE POLICY lpa_workshop_files_select_admin_submitted ON storage.objects
  AS PERMISSIVE FOR SELECT TO authenticated
  USING (
    bucket_id = 'lpa-workshop-files'
    AND lpa.is_admin()
    AND (EXISTS (
      SELECT 1
      FROM lpa.workshop_documents d
      JOIN lpa.workshops w ON w.id = d.workshop_id
      JOIN lpa.monthly_reports mr
        ON mr.trainer_id = w.trainer_id
       AND mr.month = w.report_month
      WHERE d.object_key = objects.name
        AND mr.status = 'submitted'
    ))
  );