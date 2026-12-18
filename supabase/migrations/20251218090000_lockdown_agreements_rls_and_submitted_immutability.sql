-- BUG-006 / REM-03: trainers must not read internal agreement rate tables directly.
-- BUG-007 / REM-04: submitted monthly reports are immutable for admin JWT (FR-45).

DROP POLICY IF EXISTS agreement_rates_select_authenticated ON lpa.agreement_rates;
CREATE POLICY agreement_rates_select_admin ON lpa.agreement_rates AS PERMISSIVE FOR SELECT TO authenticated
  USING (lpa.is_admin());

DROP POLICY IF EXISTS agreements_select_authenticated ON lpa.agreements;
CREATE POLICY agreements_select_admin ON lpa.agreements AS PERMISSIVE FOR SELECT TO authenticated
  USING (lpa.is_admin());

DROP POLICY IF EXISTS monthly_reports_all_admin ON lpa.monthly_reports;

CREATE OR REPLACE FUNCTION lpa.monthly_report_month_is_submitted(p_trainer_id uuid, p_month date)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM lpa.monthly_reports mr
    WHERE mr.trainer_id = p_trainer_id
      AND mr.month = p_month
      AND mr.status = 'submitted'
  );
$function$;

CREATE OR REPLACE FUNCTION lpa.workshops_assert_report_month_mutable(p_trainer_id uuid, p_report_month date)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
  IF lpa.monthly_report_month_is_submitted(p_trainer_id, p_report_month) THEN
    RAISE EXCEPTION 'workshops: submitted report month is immutable';
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.monthly_report_month_is_submitted(uuid, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.monthly_report_month_is_submitted(uuid, date) FROM anon;
REVOKE ALL ON FUNCTION lpa.workshops_assert_report_month_mutable(uuid, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.workshops_assert_report_month_mutable(uuid, date) FROM anon;

CREATE OR REPLACE FUNCTION lpa.workshops_guard_submitted_report_body()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  new_report_month date;
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM lpa.workshops_assert_report_month_mutable(OLD.trainer_id, OLD.report_month);
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    PERFORM lpa.workshops_assert_report_month_mutable(OLD.trainer_id, OLD.report_month);
    new_report_month := COALESCE(
      NEW.report_month,
      date_trunc('month', NEW.delivery_date::timestamp)::date
    );
    PERFORM lpa.workshops_assert_report_month_mutable(NEW.trainer_id, new_report_month);
    RETURN NEW;
  END IF;

  new_report_month := COALESCE(
    NEW.report_month,
    date_trunc('month', NEW.delivery_date::timestamp)::date
  );
  PERFORM lpa.workshops_assert_report_month_mutable(NEW.trainer_id, new_report_month);
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS workshops_a_guard_submitted_report_body ON lpa.workshops;
CREATE TRIGGER workshops_a_guard_submitted_report_body
  BEFORE INSERT OR UPDATE OR DELETE ON lpa.workshops
  FOR EACH ROW
  EXECUTE FUNCTION lpa.workshops_guard_submitted_report_body();

CREATE OR REPLACE FUNCTION lpa.workshop_documents_guard_submitted_report_body()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  ws_id uuid;
  trainer uuid;
  report_month date;
BEGIN
  IF TG_OP = 'DELETE' THEN
    ws_id := OLD.workshop_id;
  ELSE
    ws_id := NEW.workshop_id;
  END IF;

  SELECT w.trainer_id, w.report_month
  INTO trainer, report_month
  FROM lpa.workshops w
  WHERE w.id = ws_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'workshop_documents: workshop not found';
  END IF;

  PERFORM lpa.workshops_assert_report_month_mutable(trainer, report_month);

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS workshop_documents_a_guard_submitted_report_body ON lpa.workshop_documents;
CREATE TRIGGER workshop_documents_a_guard_submitted_report_body
  BEFORE INSERT OR UPDATE OR DELETE ON lpa.workshop_documents
  FOR EACH ROW
  EXECUTE FUNCTION lpa.workshop_documents_guard_submitted_report_body();

CREATE OR REPLACE FUNCTION lpa.monthly_reports_guard_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF NEW.trainer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'monthly_reports: trainer_id must match auth.uid()';
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'open' THEN
      RAISE EXCEPTION 'monthly_reports: new reports must be open';
    END IF;
    RETURN NEW;
  END IF;

  IF lpa.in_zero_choice_ctx()
     AND TG_OP = 'UPDATE'
     AND OLD.status = 'open'
     AND NEW.status = 'open'
     AND OLD.trainer_id = auth.uid()
     AND NEW.trainer_id IS NOT DISTINCT FROM OLD.trainer_id
     AND NEW.month IS NOT DISTINCT FROM OLD.month
     AND NEW.version IS NOT DISTINCT FROM OLD.version
     AND NEW.submitted_at IS NOT DISTINCT FROM OLD.submitted_at
     AND NEW.created_at IS NOT DISTINCT FROM OLD.created_at
     AND NEW.updated_at IS NOT DISTINCT FROM OLD.updated_at
     AND NEW.kind IN ('workshops', 'zero')
     AND NEW.kind IS DISTINCT FROM OLD.kind
  THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.status = 'submitted' THEN
    RAISE EXCEPTION 'monthly_reports: submitted reports are immutable';
  END IF;

  IF NOT lpa.in_submit_ctx() THEN
    RAISE EXCEPTION 'monthly_reports: updates require submit context';
  END IF;

  IF OLD.status <> 'open' OR NEW.status <> 'submitted' THEN
    RAISE EXCEPTION 'monthly_reports: trainers may only transition open to submitted';
  END IF;

  IF NEW.trainer_id IS DISTINCT FROM OLD.trainer_id
     OR NEW.month IS DISTINCT FROM OLD.month
     OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'monthly_reports: immutable fields cannot change on submit';
  END IF;

  IF NEW.submitted_at IS NULL THEN
    NEW.submitted_at := now();
  END IF;

  IF NEW.kind IS DISTINCT FROM OLD.kind AND NEW.kind NOT IN ('workshops', 'zero') THEN
    RAISE EXCEPTION 'monthly_reports: invalid kind';
  END IF;

  IF NEW.version IS DISTINCT FROM OLD.version AND NEW.version <= OLD.version THEN
    RAISE EXCEPTION 'monthly_reports: version must increase on submit';
  END IF;

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION lpa.monthly_reports_guard_declaration()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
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