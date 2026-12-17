-- G5: nullable postal_code on lpa.facilities (rollback drops this column only).
ALTER TABLE lpa.facilities ADD COLUMN IF NOT EXISTS postal_code text;