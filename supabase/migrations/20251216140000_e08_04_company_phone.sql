-- E08.4: optional company contact phone on trainers (AD-91).
-- Rollback (manual): drop trainers_company_phone_length; drop column company_phone.

ALTER TABLE lpa.trainers
  ADD COLUMN IF NOT EXISTS company_phone text;

COMMENT ON COLUMN lpa.trainers.company_phone IS
  'Optional company contact phone for the panel profile; trainers.phone stays unused.';

ALTER TABLE lpa.trainers
  ADD CONSTRAINT trainers_company_phone_length
    CHECK (company_phone IS NULL OR char_length(company_phone) <= 32);