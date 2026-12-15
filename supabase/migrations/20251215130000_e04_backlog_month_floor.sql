-- E04.2: Fix E03 obligation month floor so 2026 backlog months before first_reporting_month
-- are allowed. 2026 registrants: GREATEST(config_start, 2026-01-01). Later registration:
-- GREATEST(first_month, COALESCE(config_start, first_month)) — see ordinaryWindowStart in
-- features/report/domain/classify-months.ts.
-- Rollback: re-apply choose_zero_monthly_report from 20251215120200_e03_zero_choice.sql.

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
  obligation_floor date;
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

  IF EXTRACT(YEAR FROM first_month)::int = 2026 THEN
    obligation_floor := GREATEST(COALESCE(config_start, first_month), DATE '2026-01-01');
  ELSE
    obligation_floor := GREATEST(first_month, COALESCE(config_start, first_month));
  END IF;

  IF p_month < obligation_floor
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