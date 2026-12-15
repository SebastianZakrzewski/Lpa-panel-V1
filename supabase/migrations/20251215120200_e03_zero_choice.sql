-- E03.2: open-report kind toggles (workshops <-> zero) via zero_choice_ctx (no submit).

CREATE OR REPLACE FUNCTION lpa.in_zero_choice_ctx()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'lpa', 'public'
AS $function$
  SELECT COALESCE(current_setting('lpa.zero_choice_ctx', true), '') = 'on';
$function$
;

CREATE OR REPLACE FUNCTION lpa.monthly_reports_guard_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF lpa.is_admin() THEN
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

CREATE OR REPLACE FUNCTION lpa.choose_zero_monthly_report(p_month date)
 RETURNS lpa.monthly_reports
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  mr lpa.monthly_reports%ROWTYPE;
  ws_count int;
  first_month date;
  config_start date;
  warsaw_month date;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  IF p_month IS DISTINCT FROM date_trunc('month', p_month::timestamp without time zone)::date THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  warsaw_month := date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw')::date;

  SELECT t.first_reporting_month, ac.reporting_start_month
  INTO first_month, config_start
  FROM lpa.trainers t
  INNER JOIN lpa.app_config ac ON ac.id = true
  WHERE t.id = auth.uid();

  IF NOT FOUND OR first_month IS NULL THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  IF p_month < GREATEST(first_month, COALESCE(config_start, first_month))
     OR p_month > warsaw_month THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  SELECT count(*)::int
  INTO ws_count
  FROM lpa.workshops w
  WHERE w.trainer_id = auth.uid()
    AND w.report_month = p_month;

  IF ws_count > 0 THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  PERFORM set_config('lpa.zero_choice_ctx', 'on', true);

  SELECT * INTO mr
  FROM lpa.monthly_reports
  WHERE trainer_id = auth.uid()
    AND month = p_month
  FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO lpa.monthly_reports (trainer_id, month, kind, status, version)
    VALUES (auth.uid(), p_month, 'zero', 'open', 1)
    RETURNING * INTO mr;
  ELSIF mr.status <> 'open' THEN
    PERFORM set_config('lpa.zero_choice_ctx', '', true);
    RAISE EXCEPTION 'not_found';
  ELSE
    UPDATE lpa.monthly_reports
    SET kind = 'zero'
    WHERE id = mr.id
    RETURNING * INTO mr;
  END IF;

  PERFORM set_config('lpa.zero_choice_ctx', '', true);
  RETURN mr;
END;
$function$
;

CREATE OR REPLACE FUNCTION lpa.switch_monthly_report_to_workshops(p_report_id uuid)
 RETURNS lpa.monthly_reports
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  mr lpa.monthly_reports%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  PERFORM set_config('lpa.zero_choice_ctx', 'on', true);

  SELECT * INTO mr
  FROM lpa.monthly_reports
  WHERE id = p_report_id
    AND trainer_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND OR mr.status <> 'open' OR mr.kind <> 'zero' THEN
    PERFORM set_config('lpa.zero_choice_ctx', '', true);
    RAISE EXCEPTION 'not_found';
  END IF;

  UPDATE lpa.monthly_reports
  SET kind = 'workshops'
  WHERE id = mr.id
  RETURNING * INTO mr;

  PERFORM set_config('lpa.zero_choice_ctx', '', true);
  RETURN mr;
END;
$function$
;

REVOKE ALL ON FUNCTION lpa.choose_zero_monthly_report(date) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.choose_zero_monthly_report(date) FROM anon;
GRANT EXECUTE ON FUNCTION lpa.choose_zero_monthly_report(date) TO authenticated;

REVOKE ALL ON FUNCTION lpa.switch_monthly_report_to_workshops(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.switch_monthly_report_to_workshops(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION lpa.switch_monthly_report_to_workshops(uuid) TO authenticated;