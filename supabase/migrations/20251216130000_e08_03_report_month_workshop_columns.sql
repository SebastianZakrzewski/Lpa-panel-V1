-- E08.3: stored report_month, nullable delivery dates, workshop v2 columns (AD-92, AD-93).
-- Irreversible: GENERATED ALWAYS report_month cannot be restored after any row has null delivery_date.

ALTER TABLE lpa.workshops
  ADD COLUMN report_month_stored date;

UPDATE lpa.workshops
SET report_month_stored = report_month;

ALTER TABLE lpa.workshops
  ALTER COLUMN report_month_stored SET NOT NULL;

DROP INDEX lpa.workshops_trainer_report_month_idx;

DROP POLICY settlement_items_insert_owner ON lpa.settlement_items;
DROP POLICY lpa_workshop_files_select_admin_submitted ON storage.objects;

ALTER TABLE lpa.workshops
  DROP COLUMN report_month;

ALTER TABLE lpa.workshops
  RENAME COLUMN report_month_stored TO report_month;

ALTER TABLE lpa.workshops
  ALTER COLUMN delivery_date DROP NOT NULL;

CREATE INDEX workshops_trainer_report_month_idx
  ON lpa.workshops USING btree (trainer_id, report_month);

CREATE POLICY settlement_items_insert_owner ON lpa.settlement_items
  AS PERMISSIVE FOR INSERT TO authenticated
  WITH CHECK (
    trainer_id = auth.uid()
    AND lpa.in_submit_ctx()
    AND EXISTS (
      SELECT 1
      FROM lpa.monthly_reports mr
      JOIN lpa.workshops w ON w.id = settlement_items.workshop_id
      WHERE mr.id = settlement_items.report_id
        AND mr.trainer_id = auth.uid()
        AND w.trainer_id = auth.uid()
        AND w.report_month = mr.month
    )
  );

CREATE POLICY lpa_workshop_files_select_admin_submitted ON storage.objects
  AS PERMISSIVE FOR SELECT TO authenticated
  USING (
    bucket_id = 'lpa-workshop-files'
    AND lpa.is_admin()
    AND EXISTS (
      SELECT 1
      FROM lpa.workshop_documents d
      JOIN lpa.workshops w ON w.id = d.workshop_id
      JOIN lpa.monthly_reports mr
        ON mr.trainer_id = w.trainer_id
       AND mr.month = w.report_month
      WHERE d.object_key = objects.name
        AND mr.status = 'submitted'
    )
  );

ALTER TABLE lpa.workshops
  DROP CONSTRAINT workshops_delivery_end_date_check;

ALTER TABLE lpa.workshops
  ADD CONSTRAINT workshops_delivery_end_after_start_check CHECK (
    delivery_end_date IS NULL
    OR delivery_date IS NULL
    OR delivery_end_date >= delivery_date
  ),
  ADD CONSTRAINT workshops_delivery_date_report_month_check CHECK (
    delivery_date IS NULL
    OR date_trunc('month', delivery_date::timestamp)::date = report_month
  ),
  ADD CONSTRAINT workshops_delivery_end_date_report_month_check CHECK (
    delivery_end_date IS NULL
    OR date_trunc('month', delivery_end_date::timestamp)::date = report_month
  );

CREATE OR REPLACE FUNCTION lpa.workshops_set_report_month_on_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
  IF NEW.report_month IS NULL AND NEW.delivery_date IS NOT NULL THEN
    NEW.report_month := date_trunc('month', NEW.delivery_date::timestamp)::date;
  ELSIF NEW.report_month IS NULL AND NEW.delivery_date IS NULL THEN
    RAISE EXCEPTION 'workshops: report_month or delivery_date required';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER workshops_set_report_month_on_insert
  BEFORE INSERT ON lpa.workshops
  FOR EACH ROW
  EXECUTE FUNCTION lpa.workshops_set_report_month_on_insert();

CREATE OR REPLACE FUNCTION lpa.workshops_guard_report_month()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF lpa.is_admin() THEN
      IF NEW.delivery_date IS NOT NULL THEN
        NEW.report_month := date_trunc('month', NEW.delivery_date::timestamp)::date;
      END IF;
    ELSIF NEW.report_month IS DISTINCT FROM OLD.report_month THEN
      RAISE EXCEPTION 'workshops: report month cannot change';
    ELSIF NEW.delivery_date IS NOT NULL
       AND date_trunc('month', NEW.delivery_date::timestamp)::date IS DISTINCT FROM NEW.report_month THEN
      RAISE EXCEPTION 'workshops: report month cannot change';
    ELSIF NEW.delivery_end_date IS NOT NULL
       AND date_trunc('month', NEW.delivery_end_date::timestamp)::date IS DISTINCT FROM NEW.report_month THEN
      RAISE EXCEPTION 'workshops: report month cannot change';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION lpa.workshops_apply_historical()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  launch_day date;
BEGIN
  SELECT (ac.launch_at AT TIME ZONE 'Europe/Warsaw')::date
  INTO launch_day
  FROM lpa.app_config ac
  WHERE ac.id = true;

  IF launch_day IS NULL THEN
    RAISE EXCEPTION 'workshops: app_config.launch_at is not configured';
  END IF;

  IF NEW.delivery_date IS NULL THEN
    NEW.is_historical := false;
  ELSE
    NEW.is_historical := NEW.delivery_date < launch_day;
  END IF;
  RETURN NEW;
END;
$function$;

ALTER TABLE lpa.workshops
  ADD COLUMN funding_source_code text,
  ADD COLUMN funding_description text,
  ADD COLUMN foundation_order_number text,
  ADD COLUMN group_count integer,
  ADD COLUMN classes text,
  ADD COLUMN age_from integer,
  ADD COLUMN age_to integer,
  ADD COLUMN co_trainer_text text,
  ADD COLUMN course_text text;

ALTER TABLE lpa.workshops
  ADD CONSTRAINT workshops_funding_source_code_fkey
    FOREIGN KEY (funding_source_code) REFERENCES lpa.funding_sources (code) ON DELETE RESTRICT,
  ADD CONSTRAINT workshops_funding_description_check CHECK (
    funding_description IS NULL
    OR (
      funding_source_code = 'other'
      AND char_length(TRIM(BOTH FROM funding_description)) BETWEEN 1 AND 200
    )
  ),
  ADD CONSTRAINT workshops_foundation_order_number_check CHECK (
    foundation_order_number IS NULL
    OR (
      organizer = 'foundation'::lpa.workshop_organizer
      AND char_length(TRIM(BOTH FROM foundation_order_number)) BETWEEN 1 AND 100
    )
  ),
  ADD CONSTRAINT workshops_group_count_check CHECK (
    group_count IS NULL OR group_count >= 1
  ),
  ADD CONSTRAINT workshops_classes_check CHECK (
    classes IS NULL
    OR char_length(TRIM(BOTH FROM classes)) BETWEEN 1 AND 2000
  ),
  ADD CONSTRAINT workshops_course_text_check CHECK (
    course_text IS NULL
    OR char_length(TRIM(BOTH FROM course_text)) BETWEEN 1 AND 2000
  ),
  ADD CONSTRAINT workshops_co_trainer_text_check CHECK (
    co_trainer_text IS NULL
    OR char_length(TRIM(BOTH FROM co_trainer_text)) <= 200
  ),
  ADD CONSTRAINT workshops_age_from_check CHECK (
    age_from IS NULL OR (age_from >= 1 AND age_from <= 99)
  ),
  ADD CONSTRAINT workshops_age_to_check CHECK (
    age_to IS NULL OR (age_to >= 1 AND age_to <= 99)
  ),
  ADD CONSTRAINT workshops_age_range_check CHECK (
    age_from IS NULL OR age_to IS NULL OR age_from <= age_to
  );

DO $guard$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM lpa.workshops
    WHERE teaching_periods = 0
  ) THEN
    RAISE EXCEPTION 'E08-03: teaching_periods=0 row exists; refusing to tighten check';
  END IF;
END;
$guard$;

ALTER TABLE lpa.workshops
  DROP CONSTRAINT workshops_teaching_periods_check;

ALTER TABLE lpa.workshops
  ADD CONSTRAINT workshops_teaching_periods_check CHECK (
    teaching_periods IS NULL OR teaching_periods >= 1
  );

CREATE INDEX workshops_facility_report_month_idx
  ON lpa.workshops (facility_id, report_month)
  WHERE facility_id IS NOT NULL;