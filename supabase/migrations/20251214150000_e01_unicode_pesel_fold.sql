-- INV-1: fold Unicode decimal digits (e.g. fullwidth) before PESEL window scan.

CREATE OR REPLACE FUNCTION lpa.fold_decimal_digits_to_ascii(p_text text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  folded text;
BEGIN
  IF p_text IS NULL THEN
    RETURN NULL;
  END IF;

  folded := translate(
    p_text,
    chr(65296) || chr(65297) || chr(65298) || chr(65299) || chr(65300)
      || chr(65301) || chr(65302) || chr(65303) || chr(65304) || chr(65305),
    '0123456789'
  );

  RETURN folded;
END;
$function$
;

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

  digits := regexp_replace(lpa.fold_decimal_digits_to_ascii(value), '[^0-9]', '', 'g');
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