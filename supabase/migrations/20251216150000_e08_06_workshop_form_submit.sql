-- E08.6: workshop v2 submit gate, declaration parameter, revision snapshot fields.
-- Rollback (manual): drop function lpa.submit_monthly_report(uuid, integer, boolean);
--   restore the previous 2-argument submit_monthly_report body from 20251215120000_e03_workshops_submit.sql;
--   revert workshops_co_trainer_text_check if this file tightened it.

ALTER TABLE lpa.workshops
  DROP CONSTRAINT workshops_co_trainer_text_check;

UPDATE lpa.workshops
SET co_trainer_text = NULL
WHERE co_trainer_text IS NOT NULL
  AND btrim(co_trainer_text) = '';

ALTER TABLE lpa.workshops
  ADD CONSTRAINT workshops_co_trainer_text_check CHECK (
    co_trainer_text IS NULL
    OR (
      btrim(co_trainer_text) <> ''
      AND char_length(btrim(co_trainer_text)) <= 200
    )
  );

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

  -- set_config(..., is_local true): transaction-scoped; rolls back on error (no pool leak).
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

REVOKE ALL ON FUNCTION lpa.submit_monthly_report(uuid, integer) FROM authenticated;
REVOKE ALL ON FUNCTION lpa.submit_monthly_report(uuid, integer, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.submit_monthly_report(uuid, integer, boolean) FROM anon;
GRANT EXECUTE ON FUNCTION lpa.submit_monthly_report(uuid, integer, boolean) TO authenticated;
