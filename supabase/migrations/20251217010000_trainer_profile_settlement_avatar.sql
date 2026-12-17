-- Trainer profile: personal settlement choice and a private avatar object.
-- REPO-ONLY: apply on local/CI Supabase only (W7). Never push to owner-listed live databases.
-- Rollback (manual): drop the new constraints and columns; drop storage policies;
-- delete from storage.buckets where id = 'lpa-profile-photos'.

ALTER TABLE lpa.trainers
  ADD COLUMN IF NOT EXISTS billing_email text,
  ADD COLUMN IF NOT EXISTS settlement_kind text,
  ADD COLUMN IF NOT EXISTS avatar_object_key text;

COMMENT ON COLUMN lpa.trainers.settlement_kind IS
  'invoice: company name, NIP and address are required. contract: personal data only.';

COMMENT ON COLUMN lpa.trainers.billing_email IS
  'Optional billing email. Login email stays on trainers.email and is not editable here.';

COMMENT ON COLUMN lpa.trainers.avatar_object_key IS
  'Object key in the private lpa-profile-photos bucket, owned by the trainer.';

ALTER TABLE lpa.trainers
  DROP CONSTRAINT IF EXISTS trainers_settlement_contract_clears_company;

ALTER TABLE lpa.trainers
  ADD CONSTRAINT trainers_settlement_kind
    CHECK (settlement_kind IS NULL OR settlement_kind IN ('invoice', 'contract')),
  ADD CONSTRAINT trainers_settlement_invoice_company
    CHECK (
      settlement_kind IS DISTINCT FROM 'invoice'
      OR (
        company_name IS NOT NULL
        AND btrim(company_name) <> ''
        AND company_tax_id IS NOT NULL
        AND company_address IS NOT NULL
        AND btrim(company_address) <> ''
      )
    ),
  ADD CONSTRAINT trainers_billing_email_length
    CHECK (billing_email IS NULL OR char_length(billing_email) <= 320),
  ADD CONSTRAINT trainers_billing_email_rejects_pesel
    CHECK (lpa.profile_text_rejects_pesel(billing_email)),
  ADD CONSTRAINT trainers_avatar_object_key_length
    CHECK (avatar_object_key IS NULL OR char_length(avatar_object_key) <= 512);

CREATE OR REPLACE FUNCTION lpa.trainers_guard_profile_only()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;

  IF lpa.is_admin() THEN
    IF NEW.avatar_object_key IS DISTINCT FROM OLD.avatar_object_key THEN
      RAISE EXCEPTION 'trainers: only the trainer may change avatar_object_key';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'trainers: only administrators may change login email';
  END IF;

  IF NEW.billing IS DISTINCT FROM OLD.billing THEN
    RAISE EXCEPTION 'trainers: only administrators may change billing';
  END IF;

  IF NEW.activation_status IS DISTINCT FROM OLD.activation_status
     OR NEW.first_reporting_month IS DISTINCT FROM OLD.first_reporting_month
     OR NEW.final_reporting_month IS DISTINCT FROM OLD.final_reporting_month
     OR NEW.certification_verified IS DISTINCT FROM OLD.certification_verified
     OR NEW.activated_at IS DISTINCT FROM OLD.activated_at
     OR NEW.activated_by IS DISTINCT FROM OLD.activated_by
  THEN
    RAISE EXCEPTION 'trainers: only administrators may change activation, certification, or reporting months';
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'trainers: id cannot be changed';
  END IF;

  RETURN NEW;
END;
$function$
;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'lpa-profile-photos',
  'lpa-profile-photos',
  false,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY lpa_profile_photos_insert_owner ON storage.objects
  AS PERMISSIVE FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'lpa-profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY lpa_profile_photos_select_owner ON storage.objects
  AS PERMISSIVE FOR SELECT TO authenticated
  USING (
    bucket_id = 'lpa-profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY lpa_profile_photos_update_owner ON storage.objects
  AS PERMISSIVE FOR UPDATE TO authenticated
  USING (
    bucket_id = 'lpa-profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'lpa-profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY lpa_profile_photos_delete_owner ON storage.objects
  AS PERMISSIVE FOR DELETE TO authenticated
  USING (
    bucket_id = 'lpa-profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );