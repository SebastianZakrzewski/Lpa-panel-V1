BEGIN;
SELECT plan(3);

SELECT has_column(
  'lpa',
  'trainers',
  'company_phone',
  'company_phone column exists (E08-04-REQ-01)'
);

SELECT col_type_is(
  'lpa',
  'trainers',
  'company_phone',
  'text',
  'company_phone is text'
);

SELECT col_is_null(
  'lpa',
  'trainers',
  'company_phone',
  'YES',
  'company_phone is nullable'
);

SELECT * FROM finish();
ROLLBACK;