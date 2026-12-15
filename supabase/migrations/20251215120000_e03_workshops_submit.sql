-- E03.1: G8, D5 columns, licence_amount, submit_monthly_report, document guards, freeze guard.
-- Rollback (manual): drop new triggers/functions; drop columns own_pricing, frozen_amount_grosz, agreement_rate_id from workshops.

ALTER TABLE lpa.workshops
  ADD COLUMN IF NOT EXISTS own_pricing text,
  ADD COLUMN IF NOT EXISTS frozen_amount_grosz integer,
  ADD COLUMN IF NOT EXISTS agreement_rate_id uuid;

ALTER TABLE lpa.workshops
  ADD CONSTRAINT workshops_own_pricing_check
    CHECK (own_pricing IS NULL OR own_pricing IN ('unpaid', 'paid'));

ALTER TABLE lpa.workshops
  ADD CONSTRAINT workshops_frozen_amount_grosz_check
    CHECK (frozen_amount_grosz IS NULL OR frozen_amount_grosz >= 0);

ALTER TABLE lpa.workshops
  ADD CONSTRAINT workshops_agreement_rate_id_fkey
    FOREIGN KEY (agreement_rate_id) REFERENCES lpa.agreement_rates (id) ON DELETE RESTRICT;

-- G8 (R7): own_pricing replaces legacy own_compensation reads/writes in the panel.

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
  email_ok boolean;
  phone_ok boolean;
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

  IF f.kind IS NULL OR f.kind NOT IN ('school', 'organization') THEN
    RETURN false;
  END IF;

  IF length(trim(both from coalesce(f.city, ''))) = 0 THEN
    RETURN false;
  END IF;

  postal := regexp_replace(coalesce(f.postal_code, ''), '[[:space:]\u00A0]+', '', 'g');
  IF postal !~ '^[0-9]{2}-[0-9]{3}$' THEN
    RETURN false;
  END IF;

  phone_ok := length(trim(both from coalesce(f.phone, ''))) > 0;

  IF f.email IS NULL OR length(trim(both from f.email)) = 0 THEN
    email_ok := false;
  ELSIF position(' ' in f.email) > 0 OR position(chr(10) in f.email) > 0 OR position(chr(13) in f.email) > 0 THEN
    email_ok := false;
  ELSIF array_length(string_to_array(f.email, '@'), 1) <> 2 THEN
    email_ok := false;
  ELSIF length(split_part(f.email, '@', 1)) = 0 OR length(split_part(f.email, '@', 2)) = 0 THEN
    email_ok := false;
  ELSE
    email_ok := true;
  END IF;

  RETURN phone_ok OR email_ok;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.facility_is_complete(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.facility_is_complete(uuid) FROM anon;

CREATE OR REPLACE FUNCTION lpa.licence_amount_internals(p_workshop_id uuid, OUT amount_grosz integer, OUT rate_id uuid)
RETURNS record
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  w lpa.workshops%ROWTYPE;
  ar lpa.agreement_rates%ROWTYPE;
  qty int;
BEGIN
  amount_grosz := null;
  rate_id := null;

  SELECT * INTO STRICT w FROM lpa.workshops WHERE id = p_workshop_id;

  IF w.organizer IS DISTINCT FROM 'own' OR w.own_pricing IS DISTINCT FROM 'paid' THEN
    RETURN;
  END IF;

  qty := coalesce(w.children, 0);
  IF qty <= 0 THEN
    RETURN;
  END IF;

  SELECT ar.* INTO ar
  FROM lpa.agreement_rates ar
  INNER JOIN lpa.agreements ag ON ag.id = ar.agreement_id
  WHERE ar.basis = 'child'
    AND ar.direction = 'trainer_pays_foundation'
    AND ar.valid @> w.delivery_date
    AND ag.valid @> w.delivery_date
  ORDER BY ag.code
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  rate_id := ar.id;
  amount_grosz := qty * ar.rate_grosz;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.licence_amount_internals(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.licence_amount_internals(uuid) FROM anon;

CREATE OR REPLACE FUNCTION lpa.licence_amount(p_workshop_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  w lpa.workshops%ROWTYPE;
  amount integer;
BEGIN
  SELECT * INTO w FROM lpa.workshops WHERE id = p_workshop_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  IF NOT lpa.is_admin() AND w.trainer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  SELECT amount_grosz
  INTO amount
  FROM lpa.licence_amount_internals(p_workshop_id);

  RETURN amount;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.licence_amount(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.licence_amount(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION lpa.licence_amount(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION lpa.workshops_guard_frozen_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF (
      NEW.frozen_amount_grosz IS DISTINCT FROM OLD.frozen_amount_grosz
      OR NEW.agreement_rate_id IS DISTINCT FROM OLD.agreement_rate_id
    ) AND NOT lpa.in_submit_ctx() THEN
      RAISE EXCEPTION 'workshops: frozen columns are submit-only';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER workshops_guard_frozen_columns
  BEFORE UPDATE ON lpa.workshops
  FOR EACH ROW
  EXECUTE FUNCTION lpa.workshops_guard_frozen_columns();

CREATE OR REPLACE FUNCTION lpa.workshops_guard_report_month()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' AND NOT lpa.is_admin() THEN
    IF date_trunc('month', NEW.delivery_date::timestamp) IS DISTINCT FROM date_trunc(
      'month',
      OLD.delivery_date::timestamp
    ) THEN
      RAISE EXCEPTION 'workshops: report month cannot change';
    END IF;
    IF NEW.delivery_end_date IS NOT NULL OR OLD.delivery_end_date IS NOT NULL THEN
      IF date_trunc(
        'month',
        COALESCE(NEW.delivery_end_date, NEW.delivery_date)::timestamp
      ) IS DISTINCT FROM date_trunc(
        'month',
        COALESCE(OLD.delivery_end_date, OLD.delivery_date)::timestamp
      ) THEN
        RAISE EXCEPTION 'workshops: report month cannot change';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER workshops_guard_report_month
  BEFORE UPDATE ON lpa.workshops
  FOR EACH ROW
  EXECUTE FUNCTION lpa.workshops_guard_report_month();

CREATE OR REPLACE FUNCTION lpa.workshop_documents_guard_one_per_workshop()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public
AS $function$
DECLARE
  existing int;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.workshop_id::text, 0));

  SELECT count(*)::int INTO existing
  FROM lpa.workshop_documents d
  WHERE d.workshop_id = NEW.workshop_id;

  IF existing > 0 THEN
    RAISE EXCEPTION 'workshop_documents: only one document per workshop';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER workshop_documents_guard_one_per_workshop
  BEFORE INSERT ON lpa.workshop_documents
  FOR EACH ROW
  EXECUTE FUNCTION lpa.workshop_documents_guard_one_per_workshop();

CREATE OR REPLACE FUNCTION lpa.workshop_documents_verify_storage()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = lpa, public, storage
AS $function$
DECLARE
  obj_owner text;
  obj_mime text;
  obj_size bigint;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM storage.objects o
    WHERE o.bucket_id = 'lpa-workshop-files'
      AND o.name = NEW.object_key
  ) THEN
    RAISE EXCEPTION 'workshop_documents: storage object missing';
  END IF;

  SELECT (storage.foldername(o.name))[1], o.metadata->>'mimetype', (o.metadata->>'size')::bigint
  INTO obj_owner, obj_mime, obj_size
  FROM storage.objects o
  WHERE o.bucket_id = 'lpa-workshop-files'
    AND o.name = NEW.object_key;

  IF obj_owner IS DISTINCT FROM auth.uid()::text THEN
    RAISE EXCEPTION 'workshop_documents: object prefix mismatch';
  END IF;

  IF obj_mime IS NULL OR obj_mime NOT IN ('application/pdf', 'image/jpeg', 'image/png') THEN
    RAISE EXCEPTION 'workshop_documents: mime not allowed';
  END IF;

  IF obj_size IS NULL OR obj_size <= 0 OR obj_size > 10485760 THEN
    RAISE EXCEPTION 'workshop_documents: size not allowed';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER workshop_documents_verify_storage
  BEFORE INSERT ON lpa.workshop_documents
  FOR EACH ROW
  EXECUTE FUNCTION lpa.workshop_documents_verify_storage();

CREATE OR REPLACE FUNCTION lpa.replace_workshop_document(
  p_workshop_id uuid,
  p_object_key text,
  p_mime_type text,
  p_size_bytes bigint,
  p_original_name text
)
RETURNS lpa.workshop_documents
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = lpa, public
AS $function$
DECLARE
  old_row lpa.workshop_documents%ROWTYPE;
  new_row lpa.workshop_documents%ROWTYPE;
BEGIN
  SELECT * INTO old_row
  FROM lpa.workshop_documents
  WHERE workshop_id = p_workshop_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'workshop_documents: no row to replace';
  END IF;

  DELETE FROM lpa.workshop_documents WHERE id = old_row.id;

  INSERT INTO lpa.workshop_documents (
    workshop_id, object_key, mime_type, size_bytes, original_name, created_by, trainer_id
  )
  VALUES (
    p_workshop_id, p_object_key, p_mime_type, p_size_bytes, p_original_name, auth.uid(), old_row.trainer_id
  )
  RETURNING * INTO new_row;

  RETURN new_row;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.replace_workshop_document(uuid, text, text, bigint, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lpa.replace_workshop_document(uuid, text, text, bigint, text) TO authenticated;

CREATE OR REPLACE FUNCTION lpa.submit_monthly_report(p_report_id uuid, p_version integer)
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
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_found';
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
  END LOOP;

  PERFORM set_config('lpa.submit_ctx', '', true);

  SELECT coalesce(max(revision), 0) + 1 INTO rev
  FROM lpa.report_revisions
  WHERE report_id = mr.id;

  SELECT jsonb_build_object(
    'kind', mr.kind,
    'month', mr.month,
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
      ))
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
    submitted_at = coalesce(mr.submitted_at, now())
  WHERE mr2.id = mr.id
  RETURNING * INTO mr;

  RETURN mr;
END;
$function$;

REVOKE ALL ON FUNCTION lpa.submit_monthly_report(uuid, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.submit_monthly_report(uuid, integer) FROM anon;
GRANT EXECUTE ON FUNCTION lpa.submit_monthly_report(uuid, integer) TO authenticated;