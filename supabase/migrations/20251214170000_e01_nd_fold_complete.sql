-- GENERATED list: scripts/generate-unicode-nd-zeros.mjs (76 Nd blocks)
-- INV-1: complete Nd fold before PESEL scan.

CREATE OR REPLACE FUNCTION lpa.fold_decimal_digits_to_ascii(p_text text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  folded text;
  zero_cp int;
  nd_digit_run text;
BEGIN
  IF p_text IS NULL THEN
    RETURN NULL;
  END IF;

  folded := p_text;

  FOREACH zero_cp IN ARRAY ARRAY[
    1632, 1776, 1984, 2406, 2534, 2662, 2790, 2918, 3046, 3174,
    3302, 3430, 3558, 3664, 3792, 3872, 4160, 4240, 6112, 6160,
    6470, 6608, 6784, 6800, 6992, 7088, 7232, 7248, 42528, 43216,
    43264, 43472, 43504, 43600, 44016, 65296, 66720, 68912, 68928, 69734,
    69872, 69942, 70096, 70384, 70736, 70864, 71248, 71360, 71376, 71386,
    71472, 71904, 72016, 72688, 72784, 73040, 73120, 73184, 73552, 90416,
    92768, 92864, 93008, 93552, 118000, 120782, 120792, 120802, 120812, 120822,
    123200, 123632, 124144, 124401, 125264, 130032
  ]::int[]
  LOOP
    nd_digit_run :=
      chr(zero_cp) || chr(zero_cp + 1) || chr(zero_cp + 2) || chr(zero_cp + 3)
      || chr(zero_cp + 4) || chr(zero_cp + 5) || chr(zero_cp + 6) || chr(zero_cp + 7)
      || chr(zero_cp + 8) || chr(zero_cp + 9);
    folded := translate(folded, nd_digit_run, '0123456789');
  END LOOP;

  RETURN folded;
END;
$function$
;
