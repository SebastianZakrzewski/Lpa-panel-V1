-- BUG-006 / REM-03: trainers must not read internal agreement rate tables directly.
-- BUG-007 / REM-04: submitted monthly reports are immutable for admin JWT (FR-45).

DROP POLICY IF EXISTS agreement_rates_select_authenticated ON lpa.agreement_rates;
CREATE POLICY agreement_rates_select_admin ON lpa.agreement_rates AS PERMISSIVE FOR SELECT TO authenticated
  USING (lpa.is_admin());

DROP POLICY IF EXISTS agreements_select_authenticated ON lpa.agreements;
CREATE POLICY agreements_select_admin ON lpa.agreements AS PERMISSIVE FOR SELECT TO authenticated
  USING (lpa.is_admin());

DROP POLICY IF EXISTS monthly_reports_all_admin ON lpa.monthly_reports;

CREATE OR REPLACE FUNCTION lpa.monthly_reports_guard_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF lpa.is_admin() THEN
    IF TG_OP = 'UPDATE' AND OLD.status = 'submitted' THEN
      RAISE EXCEPTION 'monthly_reports: submitted reports are immutable';
    END IF;
    IF TG_OP IN ('INSERT', 'UPDATE', 'DELETE') THEN
      RAISE EXCEPTION 'monthly_reports: admin JWT cannot mutate monthly reports';
    END IF;
    RETURN NEW;
  END IF;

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

  IF NOT lpa.in_submit_ctx() THEN
    RAISE EXCEPTION 'monthly_reports: updates require submit context';
  END IF;

  IF OLD.status = 'submitted' THEN
    RAISE EXCEPTION 'monthly_reports: submitted reports are immutable for trainers';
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