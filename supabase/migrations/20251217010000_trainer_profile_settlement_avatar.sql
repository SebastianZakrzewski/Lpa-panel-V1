-- Trainer profile: personal settlement choice and a private avatar object.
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
  ADD CONSTRAINT trainers_settlement_contract_clears_company
    CHECK (
      settlement_kind IS DISTINCT FROM 'contract'
      OR (
        company_name IS NULL
        AND company_tax_id IS NULL
        AND company_address IS NULL
      )
    ),
  ADD CONSTRAINT trainers_billing_email_length
    CHECK (billing_email IS NULL OR char_length(billing_email) <= 320),
  ADD CONSTRAINT trainers_billing_email_rejects_pesel
    CHECK (lpa.profile_text_rejects_pesel(billing_email)),
  ADD CONSTRAINT trainers_avatar_object_key_length
    CHECK (avatar_object_key IS NULL OR char_length(avatar_object_key) <= 512);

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
