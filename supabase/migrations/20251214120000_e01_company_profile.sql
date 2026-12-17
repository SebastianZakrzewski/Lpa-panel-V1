-- E01.1: company profile columns, PESEL rejection, signup defaults, guard extension (V-05: handle_new_lpa_user unchanged)

ALTER TABLE lpa.trainers
  ADD COLUMN IF NOT EXISTS company_name text,
  ADD COLUMN IF NOT EXISTS company_tax_id text,
  ADD COLUMN IF NOT EXISTS company_address text;

CREATE OR REPLACE FUNCTION lpa.profile_text_rejects_pesel(value text)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  digits text;
  len_digits int;
  start_pos int;
  chunk text;
  i int;
  sum int;
  weights int[] := ARRAY[1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  check_digit int;
  last_digit int;
BEGIN
  IF value IS NULL OR btrim(value) = '' THEN
    RETURN true;
  END IF;

  digits := regexp_replace(value, '[^0-9]', '', 'g');
  len_digits := length(digits);
  IF len_digits < 11 THEN
    RETURN true;
  END IF;

  FOR start_pos IN 1..(len_digits - 10) LOOP
    chunk := substring(digits from start_pos for 11);
  sum := 0;
    FOR i IN 1..10 LOOP
      sum := sum + (substring(chunk, i, 1)::int * weights[i]);
    END LOOP;
    check_digit := (10 - (sum % 10)) % 10;
    last_digit := substring(chunk, 11, 1)::int;
    IF last_digit = check_digit THEN
      RETURN false;
    END IF;
  END LOOP;

  RETURN true;
END;
$function$
;

ALTER TABLE lpa.trainers
  ADD CONSTRAINT trainers_company_name_rejects_pesel
    CHECK (lpa.profile_text_rejects_pesel(company_name)),
  ADD CONSTRAINT trainers_company_tax_id_rejects_pesel
    CHECK (lpa.profile_text_rejects_pesel(company_tax_id)),
  ADD CONSTRAINT trainers_company_address_rejects_pesel
    CHECK (lpa.profile_text_rejects_pesel(company_address)),
  ADD CONSTRAINT trainers_company_tax_id_ten_digits
    CHECK (company_tax_id IS NULL OR company_tax_id ~ '^[0-9]{10}$');

CREATE OR REPLACE FUNCTION lpa.set_trainer_signup_defaults()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  warsaw_month date;
BEGIN
  warsaw_month := date_trunc(
    'month',
    (NEW.created_at AT TIME ZONE 'Europe/Warsaw')
  )::date;

  UPDATE lpa.trainers t
  SET
    activation_status = CASE
      WHEN t.activation_status = 'pending' THEN 'active'::lpa.activation_status
      ELSE t.activation_status
    END,
    first_reporting_month = COALESCE(t.first_reporting_month, warsaw_month)
  WHERE t.id = NEW.id
    AND (
      (t.activation_status = 'pending')
      OR t.first_reporting_month IS NULL
    );

  RETURN NEW;
END;
$function$
;

DROP TRIGGER IF EXISTS trainers_set_signup_defaults ON lpa.trainers;
CREATE TRIGGER trainers_set_signup_defaults
  AFTER INSERT ON lpa.trainers
  FOR EACH ROW
  EXECUTE FUNCTION lpa.set_trainer_signup_defaults();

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

  IF lpa.is_admin() THEN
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