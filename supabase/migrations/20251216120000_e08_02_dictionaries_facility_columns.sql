-- E08.2: read-only dictionaries, facility v2 columns, five-field completeness, declaration guard.
-- Rollback (manual): drop only objects this file adds — declaration trigger/function; monthly_reports.declaration_*;
--   facilities voivodeship index, county/voivodeship/rspo/website/contact_position columns and their constraints;
--   facility_is_complete body restore is a separate reviewed step; drop dictionary policies/tables
--   (facility_kinds, voivodeships, counties, funding_sources). Do not drop pre-existing tables.

CREATE TABLE lpa.facility_kinds (
  code text NOT NULL,
  label text NOT NULL,
  sort_order integer NOT NULL,
  active boolean NOT NULL DEFAULT true,
  CONSTRAINT facility_kinds_pkey PRIMARY KEY (code)
);

ALTER TABLE lpa.facility_kinds ENABLE ROW LEVEL SECURITY;

CREATE TABLE lpa.voivodeships (
  code text NOT NULL,
  label text NOT NULL,
  sort_order integer NOT NULL,
  CONSTRAINT voivodeships_pkey PRIMARY KEY (code)
);

ALTER TABLE lpa.voivodeships ENABLE ROW LEVEL SECURITY;

CREATE TABLE lpa.counties (
  voivodeship_code text NOT NULL,
  code text NOT NULL,
  label text NOT NULL,
  CONSTRAINT counties_pkey PRIMARY KEY (voivodeship_code, code),
  CONSTRAINT counties_voivodeship_code_fkey
    FOREIGN KEY (voivodeship_code) REFERENCES lpa.voivodeships (code) ON DELETE RESTRICT
);

ALTER TABLE lpa.counties ENABLE ROW LEVEL SECURITY;

CREATE TABLE lpa.funding_sources (
  code text NOT NULL,
  label text NOT NULL,
  sort_order integer NOT NULL,
  requires_description boolean NOT NULL,
  CONSTRAINT funding_sources_pkey PRIMARY KEY (code)
);

ALTER TABLE lpa.funding_sources ENABLE ROW LEVEL SECURITY;

INSERT INTO lpa.facility_kinds (code, label, sort_order, active) VALUES
  ('primary_school', 'Szkoła podstawowa', 1, true),
  ('high_school', 'Liceum', 2, true),
  ('technical_school', 'Technikum', 3, true),
  ('vocational_school', 'Szkoła branżowa', 4, true),
  ('mos', 'MOS', 5, true),
  ('mow', 'MOW', 6, true),
  ('sosw', 'SOSW', 7, true),
  ('kindergarten', 'Przedszkole', 8, true),
  ('sports_club', 'Klub sportowy', 9, true),
  ('other', 'Inna', 10, true),
  ('school', 'Szkoła (v1)', 98, false),
  ('organization', 'Organizacja (v1)', 99, false);

INSERT INTO lpa.voivodeships (code, label, sort_order) VALUES
  ('dolnoslaskie', 'dolnośląskie', 1),
  ('kujawsko_pomorskie', 'kujawsko-pomorskie', 2),
  ('lubelskie', 'lubelskie', 3),
  ('lubuskie', 'lubuskie', 4),
  ('lodzkie', 'łódzkie', 5),
  ('malopolskie', 'małopolskie', 6),
  ('mazowieckie', 'mazowieckie', 7),
  ('opolskie', 'opolskie', 8),
  ('podkarpackie', 'podkarpackie', 9),
  ('podlaskie', 'podlaskie', 10),
  ('pomorskie', 'pomorskie', 11),
  ('slaskie', 'śląskie', 12),
  ('swietokrzyskie', 'świętokrzyskie', 13),
  ('warminsko_mazurskie', 'warmińsko-mazurskie', 14),
  ('wielkopolskie', 'wielkopolskie', 15),
  ('zachodniopomorskie', 'zachodniopomorskie', 16);

INSERT INTO lpa.funding_sources (code, label, sort_order, requires_description) VALUES
  ('school', 'Szkoła', 1, false),
  ('local_government', 'Samorząd', 2, false),
  ('sponsor', 'Sponsor', 3, false),
  ('parents', 'Rodzice', 4, false),
  ('foundation', 'Fundacja', 5, false),
  ('own_funds', 'Środki własne', 6, false),
  ('grant', 'Grant', 7, false),
  ('other', 'Inne', 8, true);

GRANT SELECT ON lpa.facility_kinds TO authenticated;
GRANT SELECT ON lpa.voivodeships TO authenticated;
GRANT SELECT ON lpa.counties TO authenticated;
GRANT SELECT ON lpa.funding_sources TO authenticated;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON lpa.facility_kinds FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON lpa.voivodeships FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON lpa.counties FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON lpa.funding_sources FROM authenticated;

GRANT SELECT ON lpa.facility_kinds TO lpa_backup_dump;
GRANT SELECT ON lpa.voivodeships TO lpa_backup_dump;
GRANT SELECT ON lpa.counties TO lpa_backup_dump;
GRANT SELECT ON lpa.funding_sources TO lpa_backup_dump;

CREATE POLICY facility_kinds_select_authenticated ON lpa.facility_kinds
  AS PERMISSIVE FOR SELECT TO authenticated USING (true);

CREATE POLICY voivodeships_select_authenticated ON lpa.voivodeships
  AS PERMISSIVE FOR SELECT TO authenticated USING (true);

CREATE POLICY counties_select_authenticated ON lpa.counties
  AS PERMISSIVE FOR SELECT TO authenticated USING (true);

CREATE POLICY funding_sources_select_authenticated ON lpa.funding_sources
  AS PERMISSIVE FOR SELECT TO authenticated USING (true);

ALTER TABLE lpa.facilities
  ADD COLUMN voivodeship_code text,
  ADD COLUMN county_code text,
  ADD COLUMN rspo text,
  ADD COLUMN website text,
  ADD COLUMN contact_position text;

ALTER TABLE lpa.facilities
  ADD CONSTRAINT facilities_rspo_length_check
    CHECK (rspo IS NULL OR char_length(rspo) <= 32),
  ADD CONSTRAINT facilities_website_length_check
    CHECK (website IS NULL OR char_length(website) <= 500),
  ADD CONSTRAINT facilities_contact_position_length_check
    CHECK (contact_position IS NULL OR char_length(contact_position) <= 200);

ALTER TABLE lpa.facilities DROP CONSTRAINT facilities_kind_check;

ALTER TABLE lpa.facilities
  ADD CONSTRAINT facilities_kind_fkey
    FOREIGN KEY (kind) REFERENCES lpa.facility_kinds (code) ON DELETE RESTRICT,
  ADD CONSTRAINT facilities_voivodeship_code_fkey
    FOREIGN KEY (voivodeship_code) REFERENCES lpa.voivodeships (code) ON DELETE RESTRICT,
  ADD CONSTRAINT facilities_county_fkey
    FOREIGN KEY (voivodeship_code, county_code)
    REFERENCES lpa.counties (voivodeship_code, code) ON DELETE RESTRICT;

CREATE INDEX facilities_voivodeship_active_idx
  ON lpa.facilities (voivodeship_code)
  WHERE archived_at IS NULL;

CREATE OR REPLACE FUNCTION lpa.facility_is_complete(p_facility_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  f lpa.facilities%ROWTYPE;
  postal text;
BEGIN
  SELECT * INTO f FROM lpa.facilities WHERE id = p_facility_id;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF f.archived_at IS NOT NULL THEN
    RETURN false;
  END IF;

  IF length(trim(both from coalesce(f.name, ''))) = 0 THEN
    RETURN false;
  END IF;

  IF f.kind IS NULL OR NOT EXISTS (
    SELECT 1
    FROM lpa.facility_kinds fk
    WHERE fk.code = f.kind
      AND fk.active = true
  ) THEN
    RETURN false;
  END IF;

  IF length(trim(both from coalesce(f.city, ''))) = 0 THEN
    RETURN false;
  END IF;

  postal := regexp_replace(coalesce(f.postal_code, ''), '[[:space:]\u00A0]+', '', 'g');
  IF postal !~ '^[0-9]{2}-[0-9]{3}$' THEN
    RETURN false;
  END IF;

  IF f.voivodeship_code IS NULL OR length(trim(both from f.voivodeship_code)) = 0 THEN
    RETURN false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM lpa.voivodeships v WHERE v.code = f.voivodeship_code
  ) THEN
    RETURN false;
  END IF;

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.facility_is_complete(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.facility_is_complete(uuid) FROM anon;

ALTER TABLE lpa.monthly_reports
  ADD COLUMN declaration_at timestamp with time zone,
  ADD COLUMN declaration_by uuid;

ALTER TABLE lpa.monthly_reports
  ADD CONSTRAINT monthly_reports_declaration_by_fkey
    FOREIGN KEY (declaration_by) REFERENCES auth.users (id) ON DELETE RESTRICT;

CREATE OR REPLACE FUNCTION lpa.monthly_reports_guard_declaration()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF (NEW.declaration_at IS NOT NULL OR NEW.declaration_by IS NOT NULL)
       AND NOT lpa.in_submit_ctx() THEN
      RAISE EXCEPTION 'monthly_reports: declaration columns require submit context';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.declaration_at IS DISTINCT FROM OLD.declaration_at
     OR NEW.declaration_by IS DISTINCT FROM OLD.declaration_by THEN
    IF NOT lpa.in_submit_ctx() THEN
      RAISE EXCEPTION 'monthly_reports: declaration columns require submit context';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER monthly_reports_guard_declaration
  BEFORE INSERT OR UPDATE ON lpa.monthly_reports
  FOR EACH ROW
  EXECUTE FUNCTION lpa.monthly_reports_guard_declaration();