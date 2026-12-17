-- Google OAuth story 1: idempotent trainer provisioning for linked Google identities.
-- REPO-ONLY: local/CI Supabase (W7). Does not modify handle_new_lpa_user (V-05).

CREATE OR REPLACE FUNCTION lpa.provision_google_trainer()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'auth', 'pg_catalog'
AS $function$
DECLARE
  v_uid uuid;
  v_email text;
  v_first_name text;
  v_last_name text;
  v_start_month date;
  v_role_inserted boolean;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN 'ineligible';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM auth.identities i
    WHERE i.user_id = v_uid
      AND i.provider = 'google'
  ) THEN
    RETURN 'ineligible';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM lpa.user_roles ur
    WHERE ur.user_id = v_uid
  ) OR EXISTS (
    SELECT 1
    FROM lpa.trainers t
    WHERE t.id = v_uid
  ) THEN
    RETURN 'existing';
  END IF;

  SELECT
    u.email,
    COALESCE(NULLIF(btrim(u.raw_user_meta_data ->> 'given_name'), ''), ''),
    COALESCE(NULLIF(btrim(u.raw_user_meta_data ->> 'family_name'), ''), '')
  INTO v_email, v_first_name, v_last_name
  FROM auth.users u
  WHERE u.id = v_uid;

  IF NOT FOUND OR v_email IS NULL OR btrim(v_email) = '' THEN
    RETURN 'ineligible';
  END IF;

  SELECT ac.reporting_start_month
  INTO v_start_month
  FROM lpa.app_config ac
  WHERE ac.id = true;

  IF v_start_month IS NULL THEN
    v_start_month := DATE '2026-01-01';
  END IF;

  INSERT INTO lpa.trainers (
    id,
    first_name,
    last_name,
    email,
    activation_status,
    first_reporting_month,
    certification_verified,
    activated_at
  )
  VALUES (
    v_uid,
    v_first_name,
    v_last_name,
    v_email,
    'active',
    v_start_month,
    true,
    now()
  )
  ON CONFLICT (id) DO NOTHING;

  WITH ins AS (
    INSERT INTO lpa.user_roles (user_id, role)
    VALUES (v_uid, 'trainer')
    ON CONFLICT DO NOTHING
    RETURNING 1
  )
  SELECT EXISTS (SELECT 1 FROM ins) INTO v_role_inserted;

  IF v_role_inserted THEN
    RETURN 'created';
  END IF;

  RETURN 'existing';
END;
$function$
;

REVOKE ALL ON FUNCTION lpa.provision_google_trainer() FROM PUBLIC;
REVOKE ALL ON FUNCTION lpa.provision_google_trainer() FROM anon;
GRANT EXECUTE ON FUNCTION lpa.provision_google_trainer() TO authenticated;