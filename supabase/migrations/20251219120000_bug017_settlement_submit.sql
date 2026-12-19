-- BUG-017 / Story F4: populate settlement_items on monthly report submit (3 billing models).
-- Rollback (manual): restore submit_monthly_report from 20251216150000_e08_06_workshop_form_submit.sql;
--   restore settlement_item_versions_validate from baseline; drop lpa.upsert_settlement_item_for_workshop.

CREATE OR REPLACE FUNCTION lpa.settlement_item_versions_validate()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'lpa'
AS $function$
DECLARE
  w lpa.workshops%ROWTYPE;
  expected_basis text;
  expected_quantity int;
  rate_row lpa.agreement_rates%ROWTYPE;
BEGIN
  SELECT wsh.* INTO STRICT w
  FROM lpa.settlement_items si
  JOIN lpa.workshops wsh ON wsh.id = si.workshop_id
  WHERE si.id = NEW.item_id;

  IF w.organizer IS NULL OR w.delivery_date IS NULL THEN
    RAISE EXCEPTION 'settlement_item_versions: workshop missing organizer or delivery_date';
  END IF;

  IF w.organizer = 'own' AND COALESCE(w.own_pricing, 'unpaid') = 'unpaid' THEN
    expected_basis := 'child';
    expected_quantity := 0;
  ELSIF w.organizer = 'own' THEN
    expected_basis := 'child';
    expected_quantity := COALESCE(w.children, 0);
  ELSE
    expected_basis := 'hour';
    expected_quantity := COALESCE(w.teaching_periods, 0);
  END IF;

  IF NEW.basis IS DISTINCT FROM expected_basis THEN
    RAISE EXCEPTION 'settlement_item_versions: basis does not match workshop organizer';
  END IF;

  IF NEW.quantity IS DISTINCT FROM expected_quantity THEN
    RAISE EXCEPTION 'settlement_item_versions: quantity does not match workshop counts';
  END IF;

  IF expected_quantity = 0
     AND w.organizer = 'own'
     AND COALESCE(w.own_pricing, 'unpaid') = 'unpaid'
  THEN
    IF NEW.amount_grosz IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'settlement_item_versions: own unpaid amount must be zero';
    END IF;
    RETURN NEW;
  END IF;

  SELECT ar.* INTO rate_row
  FROM lpa.agreement_rates ar
  INNER JOIN lpa.agreements ag ON ag.id = ar.agreement_id
  WHERE ar.agreement_id = NEW.agreement_id
    AND ar.basis = NEW.basis
    AND ar.direction = NEW.direction
    AND ar.rate_grosz = NEW.rate_grosz
    AND ag.valid @> w.delivery_date
    AND ar.valid @> w.delivery_date
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'settlement_item_versions: rate does not match agreement on delivery date';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION lpa.upsert_settlement_item_for_workshop(
  p_report_id uuid,
  p_workshop_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  w lpa.workshops%ROWTYPE;
  mr lpa.monthly_reports%ROWTYPE;
  v_item lpa.settlement_items%ROWTYPE;
  v_ar lpa.agreement_rates%ROWTYPE;
  v_basis text;
  v_direction text;
  v_qty int;
  v_rate_grosz int;
  v_amount int;
  v_agreement_id uuid;
  v_workshop_version int;
  v_next_version int;
  v_status text;
BEGIN
  IF NOT lpa.in_submit_ctx() THEN
    RAISE EXCEPTION 'upsert_settlement_item_for_workshop: submit context required';
  END IF;

  SELECT * INTO STRICT mr FROM lpa.monthly_reports WHERE id = p_report_id;
  SELECT * INTO STRICT w FROM lpa.workshops WHERE id = p_workshop_id;

  IF w.trainer_id IS DISTINCT FROM mr.trainer_id OR w.report_month IS DISTINCT FROM mr.month THEN
    RAISE EXCEPTION 'upsert_settlement_item_for_workshop: workshop does not belong to report';
  END IF;

  v_workshop_version := w.version;
  v_status := CASE WHEN w.is_historical THEN 'review' ELSE 'eligible' END;

  IF w.organizer = 'foundation' THEN
    v_basis := 'hour';
    v_direction := 'foundation_pays_trainer';
    v_qty := COALESCE(w.teaching_periods, 0);
    IF v_qty < 1 THEN
      RAISE EXCEPTION 'settlement_incomplete_workshop';
    END IF;

    SELECT ar.* INTO v_ar
    FROM lpa.agreement_rates ar
    INNER JOIN lpa.agreements ag ON ag.id = ar.agreement_id
    WHERE ar.basis = 'hour'
      AND ar.direction = 'foundation_pays_trainer'
      AND ar.valid @> w.delivery_date
      AND ag.valid @> w.delivery_date
    ORDER BY ag.code
    LIMIT 1;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'settlement_rate_unavailable';
    END IF;

    v_agreement_id := v_ar.agreement_id;
    v_rate_grosz := v_ar.rate_grosz;
    v_amount := v_qty * v_rate_grosz;

  ELSIF w.organizer = 'own' AND w.own_pricing = 'paid' THEN
    v_basis := 'child';
    v_direction := 'trainer_pays_foundation';
    v_qty := COALESCE(w.children, 0);
    IF v_qty < 1 THEN
      RAISE EXCEPTION 'settlement_incomplete_workshop';
    END IF;

    IF w.agreement_rate_id IS NULL OR w.frozen_amount_grosz IS NULL THEN
      RAISE EXCEPTION 'settlement_rate_unavailable';
    END IF;

    SELECT ar.* INTO v_ar
    FROM lpa.agreement_rates ar
    WHERE ar.id = w.agreement_rate_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'settlement_rate_unavailable';
    END IF;

    v_agreement_id := v_ar.agreement_id;
    v_rate_grosz := v_ar.rate_grosz;
    v_amount := w.frozen_amount_grosz;

    IF v_amount IS DISTINCT FROM v_qty * v_rate_grosz THEN
      RAISE EXCEPTION 'settlement_frozen_amount_mismatch';
    END IF;

  ELSIF w.organizer = 'own' AND COALESCE(w.own_pricing, 'unpaid') = 'unpaid' THEN
    v_basis := 'child';
    v_direction := 'trainer_pays_foundation';
    v_qty := 0;
    v_amount := 0;

    SELECT ar.* INTO v_ar
    FROM lpa.agreement_rates ar
    INNER JOIN lpa.agreements ag ON ag.id = ar.agreement_id
    WHERE ar.basis = 'child'
      AND ar.direction = 'trainer_pays_foundation'
      AND ar.valid @> w.delivery_date
      AND ag.valid @> w.delivery_date
    ORDER BY ag.code
    LIMIT 1;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'settlement_rate_unavailable';
    END IF;

    v_agreement_id := v_ar.agreement_id;
    v_rate_grosz := v_ar.rate_grosz;

  ELSE
    RAISE EXCEPTION 'settlement_unsupported_workshop_model';
  END IF;

  SELECT * INTO v_item
  FROM lpa.settlement_items
  WHERE workshop_id = p_workshop_id
  FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO lpa.settlement_items (report_id, workshop_id, trainer_id, status, current_version)
    VALUES (p_report_id, p_workshop_id, w.trainer_id, v_status, 1)
    RETURNING * INTO v_item;

    INSERT INTO lpa.settlement_item_versions (
      item_id,
      version,
      workshop_version,
      agreement_id,
      basis,
      direction,
      quantity,
      rate_grosz,
      amount_grosz
    )
    VALUES (
      v_item.id,
      1,
      v_workshop_version,
      v_agreement_id,
      v_basis,
      v_direction,
      v_qty,
      v_rate_grosz,
      v_amount
    );
    RETURN;
  END IF;

  IF v_item.status = 'returned' THEN
    v_next_version := v_item.current_version + 1;

    UPDATE lpa.settlement_items si
    SET
      current_version = v_next_version,
      status = v_status
    WHERE si.id = v_item.id;

    INSERT INTO lpa.settlement_item_versions (
      item_id,
      version,
      workshop_version,
      agreement_id,
      basis,
      direction,
      quantity,
      rate_grosz,
      amount_grosz
    )
    VALUES (
      v_item.id,
      v_next_version,
      v_workshop_version,
      v_agreement_id,
      v_basis,
      v_direction,
      v_qty,
      v_rate_grosz,
      v_amount
    );
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.upsert_settlement_item_for_workshop(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.upsert_settlement_item_for_workshop(uuid, uuid) FROM anon;

CREATE OR REPLACE FUNCTION lpa.submit_monthly_report(p_report_id uuid, p_version integer)
RETURNS lpa.monthly_reports
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
  RAISE EXCEPTION 'declaration_required';
END;
$function$;

CREATE OR REPLACE FUNCTION lpa.submit_monthly_report(
  p_report_id uuid,
  p_version integer,
  p_declared boolean
)
RETURNS lpa.monthly_reports
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  mr lpa.monthly_reports%ROWTYPE;
  ws_row lpa.workshops%ROWTYPE;
  freeze_amount integer;
  freeze_rate_id uuid;
  snap jsonb;
  ws_count int;
  rev int;
  classes_trim text;
  course_trim text;
  funding_desc_trim text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  IF p_declared IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'declaration_required';
  END IF;

  SELECT * INTO mr
  FROM lpa.monthly_reports
  WHERE id = p_report_id
    AND trainer_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  IF mr.status = 'submitted' THEN
    RETURN mr;
  END IF;

  IF mr.version IS DISTINCT FROM p_version THEN
    RAISE EXCEPTION 'stale_version';
  END IF;

  SELECT count(*)::int INTO ws_count
  FROM lpa.workshops w
  WHERE w.trainer_id = mr.trainer_id
    AND w.report_month = mr.month
    AND w.state IN ('draft', 'returned');

  IF mr.kind = 'zero' THEN
    IF ws_count > 0 THEN
      RAISE EXCEPTION 'zero_report_has_workshops';
    END IF;
  ELSIF mr.kind = 'workshops' THEN
    IF ws_count = 0 THEN
      RAISE EXCEPTION 'workshops_required';
    END IF;
  ELSE
    RAISE EXCEPTION 'invalid_kind';
  END IF;

  FOR ws_row IN
    SELECT *
    FROM lpa.workshops
    WHERE trainer_id = mr.trainer_id
      AND report_month = mr.month
      AND state IN ('draft', 'returned')
  LOOP
    IF ws_row.organizer = 'own' AND NOT EXISTS (
      SELECT 1 FROM lpa.workshop_documents d WHERE d.workshop_id = ws_row.id
    ) THEN
      RAISE EXCEPTION 'missing_document';
    END IF;

    IF ws_row.facility_id IS NULL OR NOT lpa.facility_is_complete(ws_row.facility_id) THEN
      RAISE EXCEPTION 'incomplete_facility';
    END IF;

    IF ws_row.teaching_periods IS NULL OR ws_row.teaching_periods < 1 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    IF ws_row.delivery_date IS NULL OR ws_row.delivery_end_date IS NULL THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    IF ws_row.funding_source_code IS NULL OR length(trim(both from ws_row.funding_source_code)) = 0 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    funding_desc_trim := trim(both from coalesce(ws_row.funding_description, ''));
    IF ws_row.funding_source_code = 'other' THEN
      IF length(funding_desc_trim) < 1 OR length(funding_desc_trim) > 200 THEN
        RAISE EXCEPTION 'incomplete_workshop';
      END IF;
    END IF;

    IF ws_row.group_count IS NULL OR ws_row.group_count < 1 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    classes_trim := trim(both from coalesce(ws_row.classes, ''));
    IF length(classes_trim) < 1 OR length(classes_trim) > 2000 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    IF ws_row.age_from IS NULL OR ws_row.age_from < 1 OR ws_row.age_from > 99 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    IF ws_row.age_to IS NULL OR ws_row.age_to < 1 OR ws_row.age_to > 99 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    IF ws_row.age_from > ws_row.age_to THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    IF ws_row.children IS NULL OR ws_row.children < 1 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;

    course_trim := trim(both from coalesce(ws_row.course_text, ''));
    IF length(course_trim) < 1 OR length(course_trim) > 2000 THEN
      RAISE EXCEPTION 'incomplete_workshop';
    END IF;
  END LOOP;

  PERFORM set_config('lpa.submit_ctx', 'on', true);

  FOR ws_row IN
    SELECT *
    FROM lpa.workshops
    WHERE trainer_id = mr.trainer_id
      AND report_month = mr.month
      AND state IN ('draft', 'returned')
  LOOP
    SELECT amount_grosz, rate_id
    INTO freeze_amount, freeze_rate_id
    FROM lpa.licence_amount_internals(ws_row.id);

    UPDATE lpa.workshops ws
    SET
      frozen_amount_grosz = freeze_amount,
      agreement_rate_id = freeze_rate_id,
      state = 'submitted',
      version = ws.version + 1
    WHERE ws.id = ws_row.id;

    PERFORM lpa.upsert_settlement_item_for_workshop(mr.id, ws_row.id);
  END LOOP;

  SELECT coalesce(max(revision), 0) + 1 INTO rev
  FROM lpa.report_revisions
  WHERE report_id = mr.id;

  SELECT jsonb_build_object(
    'kind', mr.kind,
    'month', mr.month,
    'declarationAt', now(),
    'declarationBy', auth.uid(),
    'workshops', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'id', w.id,
        'facilityId', w.facility_id,
        'organizer', w.organizer,
        'ownPricing', w.own_pricing,
        'children', w.children,
        'teachingPeriods', w.teaching_periods,
        'deliveryDate', w.delivery_date,
        'deliveryEndDate', w.delivery_end_date,
        'fundingSourceCode', w.funding_source_code,
        'fundingDescription', w.funding_description,
        'foundationOrderNumber', w.foundation_order_number,
        'groupCount', w.group_count,
        'classes', w.classes,
        'ageFrom', w.age_from,
        'ageTo', w.age_to,
        'coTrainerText', w.co_trainer_text,
        'courseText', w.course_text,
        'frozenAmountGrosz', w.frozen_amount_grosz,
        'document', (
          SELECT jsonb_build_object(
            'originalName', d.original_name,
            'mimeType', d.mime_type,
            'sizeBytes', d.size_bytes
          )
          FROM lpa.workshop_documents d
          WHERE d.workshop_id = w.id
          LIMIT 1
        )
      ) ORDER BY w.created_at)
      FROM lpa.workshops w
      WHERE w.trainer_id = mr.trainer_id
        AND w.report_month = mr.month
    ), '[]'::jsonb)
  ) INTO snap;

  INSERT INTO lpa.report_revisions (report_id, revision, kind, snapshot, submitted_by)
  VALUES (mr.id, rev, mr.kind, snap, auth.uid());

  UPDATE lpa.monthly_reports mr2
  SET
    status = 'submitted',
    version = mr.version + 1,
    submitted_at = coalesce(mr.submitted_at, now()),
    declaration_at = now(),
    declaration_by = auth.uid()
  WHERE mr2.id = mr.id
  RETURNING * INTO mr;

  PERFORM set_config('lpa.submit_ctx', '', true);

  RETURN mr;
END;
$function$;

-- Idempotent backfill for workshops on already-submitted reports.
DO $backfill$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT w.id AS workshop_id, mr.id AS report_id, w.trainer_id
    FROM lpa.workshops w
    INNER JOIN lpa.monthly_reports mr
      ON mr.trainer_id = w.trainer_id
     AND mr.month = w.report_month
     AND mr.status = 'submitted'
    WHERE w.state = 'submitted'
      AND NOT EXISTS (
        SELECT 1 FROM lpa.settlement_items si WHERE si.workshop_id = w.id
      )
  LOOP
    PERFORM set_config(
      'request.jwt.claims',
      json_build_object('sub', r.trainer_id::text, 'role', 'authenticated')::text,
      true
    );
    PERFORM set_config('lpa.submit_ctx', 'on', true);
    PERFORM lpa.upsert_settlement_item_for_workshop(r.report_id, r.workshop_id);
    PERFORM set_config('lpa.submit_ctx', '', true);
  END LOOP;
END
$backfill$;