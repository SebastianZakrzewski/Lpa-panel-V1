-- M3 onboarding: backfill welcome_email_sent_at for existing trainers; guard column from JWT clients.

UPDATE lpa.trainers
SET welcome_email_sent_at = COALESCE(created_at, now())
WHERE welcome_email_sent_at IS NULL;

CREATE OR REPLACE FUNCTION lpa.trainers_guard_profile_only()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;

  IF NEW.welcome_email_sent_at IS DISTINCT FROM OLD.welcome_email_sent_at THEN
    IF COALESCE(auth.jwt() ->> 'role', '') <> 'service_role'
       AND current_user NOT IN ('postgres', 'supabase_admin') THEN
      RAISE EXCEPTION 'trainers: only service role may change welcome_email_sent_at';
    END IF;
  END IF;

  IF lpa.is_admin() THEN
    IF NEW.avatar_object_key IS DISTINCT FROM OLD.avatar_object_key THEN
      RAISE EXCEPTION 'trainers: only the trainer may change avatar_object_key';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'trainers: only administrators may change login email';
  END IF;

  IF NEW.billing IS DISTINCT FROM OLD.billing THEN
    RAISE EXCEPTION 'trainers: only administrators may change billing';
  END IF;

  IF NEW.activation_status IS DISTINCT FROM OLD.activation_status
     OR NEW.first_reporting_month IS DISTINCT FROM OLD.first_reporting_month
     OR NEW.final_reporting_month IS DISTINCT FROM OLD.final_reporting_month
     OR NEW.certification_verified IS DISTINCT FROM OLD.certification_verified
     OR NEW.activated_at IS DISTINCT FROM OLD.activated_at
     OR NEW.activated_by IS DISTINCT FROM OLD.activated_by
  THEN
    RAISE EXCEPTION 'trainers: only administrators may change activation, certification, or reporting months';
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'trainers: id cannot be changed';
  END IF;

  RETURN NEW;
END;
$function$
;