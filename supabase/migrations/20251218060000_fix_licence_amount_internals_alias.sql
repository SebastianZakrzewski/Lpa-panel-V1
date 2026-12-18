-- BUG-005 / REM-01: PostgreSQL 17 rejects PL/pgSQL record names that shadow table aliases
-- in SQL inside the same function (42702 on ar.agreement_id in licence_amount_internals).

CREATE OR REPLACE FUNCTION lpa.licence_amount_internals(p_workshop_id uuid, OUT amount_grosz integer, OUT rate_id uuid)
RETURNS record
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  v_w lpa.workshops%ROWTYPE;
  v_ar lpa.agreement_rates%ROWTYPE;
  qty int;
BEGIN
  amount_grosz := null;
  rate_id := null;

  SELECT * INTO STRICT v_w FROM lpa.workshops WHERE id = p_workshop_id;

  IF v_w.organizer IS DISTINCT FROM 'own' OR v_w.own_pricing IS DISTINCT FROM 'paid' THEN
    RETURN;
  END IF;

  qty := coalesce(v_w.children, 0);
  IF qty <= 0 THEN
    RETURN;
  END IF;

  SELECT ar.* INTO v_ar
  FROM lpa.agreement_rates ar
  INNER JOIN lpa.agreements ag ON ag.id = ar.agreement_id
  WHERE ar.basis = 'child'
    AND ar.direction = 'trainer_pays_foundation'
    AND ar.valid @> v_w.delivery_date
    AND ag.valid @> v_w.delivery_date
  ORDER BY ag.code
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  rate_id := v_ar.id;
  amount_grosz := qty * v_ar.rate_grosz;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.licence_amount_internals(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.licence_amount_internals(uuid) FROM anon;