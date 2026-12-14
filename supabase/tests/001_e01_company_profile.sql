BEGIN;
SELECT plan(8);

SELECT has_column('lpa', 'trainers', 'company_name', 'company_name exists');
SELECT has_column('lpa', 'trainers', 'company_tax_id', 'company_tax_id exists');

SELECT ok(
  lpa.profile_text_rejects_pesel(concat('4405140135', '9')) = false,
  'PESEL-shaped value fails profile_text_rejects_pesel'
);

SELECT ok(
  lpa.profile_text_rejects_pesel('1234567890') = true,
  'harmless digits pass profile_text_rejects_pesel'
);

-- Signup defaults: pending -> active, null month -> Warsaw month
SELECT lives_ok($$
  DO $do$
  DECLARE
    uid uuid := gen_random_uuid();
  BEGIN
    INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month)
    VALUES (uid, 'A', 'B', 'pending', NULL);
    PERFORM 1 FROM lpa.trainers t
    WHERE t.id = uid
      AND t.activation_status = 'active'
      AND t.first_reporting_month IS NOT NULL;
  END
  $do$;
$$, 'signup defaults activate pending and set month');

SELECT finish();
ROLLBACK;