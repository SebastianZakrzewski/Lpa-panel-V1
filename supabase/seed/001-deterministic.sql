-- Deterministic E02 fixtures. @example.com only. No production copies.
-- Trainer A: complete facility. Trainer B: incomplete facility. Trainer C: empty company name.
-- Admin: admin@example.com (same password as trainers) for local /admin.

DO $seed$
DECLARE
  uid_a uuid := 'a0000001-0001-4001-8001-000000000001';
  uid_b uuid := 'a0000001-0001-4001-8001-000000000002';
  uid_c uuid := 'a0000001-0001-4001-8001-000000000003';
  uid_admin uuid := 'a0000001-0001-4001-8001-000000000010';
BEGIN
  -- GoTrue scans token/email_change varchar columns as non-null strings (empty '', not SQL NULL).
  INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  VALUES
    (uid_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'trener-a@example.com', crypt('haslo1234', gen_salt('bf')), now(), '', '', '', '',
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
    (uid_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'trener-b@example.com', crypt('haslo1234', gen_salt('bf')), now(), '', '', '', '',
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
    (uid_c, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'trener-c@example.com', crypt('haslo1234', gen_salt('bf')), now(), '', '', '', '',
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
    (uid_admin, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'admin@example.com', crypt('haslo1234', gen_salt('bf')), now(), '', '', '', '',
      '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now())
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO lpa.user_roles (user_id, role)
  VALUES (uid_admin, 'admin')
  ON CONFLICT DO NOTHING;

  INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month, company_name)
  VALUES
    (uid_a, 'A', 'Test', 'active', date_trunc('month', now())::date, 'Firma przykładowa A'),
    (uid_b, 'B', 'Test', 'active', date_trunc('month', now())::date, 'Firma przykładowa B'),
    (uid_c, 'C', 'Test', 'active', date_trunc('month', now())::date, NULL),
    (uid_admin, 'Admin', 'Seed', 'active', date_trunc('month', now())::date, NULL)
  ON CONFLICT (id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    activation_status = EXCLUDED.activation_status;

  -- launch_at in the past; reporting_start_month matches production default (2026-01).
  INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
  VALUES (
    true,
    timestamptz '2025-01-01 00:00:00+00',
    5,
    DATE '2026-01-01'
  )
  ON CONFLICT (id) DO UPDATE SET
    launch_at = EXCLUDED.launch_at,
    reporting_deadline_day = EXCLUDED.reporting_deadline_day,
    reporting_start_month = EXCLUDED.reporting_start_month;

  INSERT INTO lpa.agreements (id, code, name, valid)
  VALUES (
    'a0000001-0001-4001-8001-00000000a901',
    'seed-settlement-default',
    'Seed settlement agreement',
    daterange('2020-01-01', NULL)
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
  VALUES
    (
      'a0000001-0001-4001-8001-00000000a911',
      'a0000001-0001-4001-8001-00000000a901',
      'child',
      'trainer_pays_foundation',
      100,
      daterange('2020-01-01', NULL)
    ),
    (
      'a0000001-0001-4001-8001-00000000a912',
      'a0000001-0001-4001-8001-00000000a901',
      'hour',
      'foundation_pays_trainer',
      100,
      daterange('2020-01-01', NULL)
    )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO lpa.facilities (
    id, owner_trainer_id, kind, name, city, postal_code, address, phone, email, created_at
  )
  VALUES
    (
      'f0000001-0001-4001-8001-000000000001',
      uid_a,
      'school',
      'Placówka przykładowa A',
      'Miasto przykładowe',
      '00-000',
      NULL,
      '123456789',
      'placowka-a@example.com',
      now() - interval '2 days'
    ),
    (
      'f0000001-0001-4001-8001-000000000002',
      uid_b,
      'organization',
      'Placówka przykładowa B',
      'Miasto przykładowe',
      NULL,
      NULL,
      NULL,
      NULL,
      now() - interval '3 days'
    )
  ON CONFLICT (id) DO UPDATE SET
    created_at = EXCLUDED.created_at;

  FOR n IN 3..26 LOOP
    INSERT INTO lpa.facilities (
      id,
      owner_trainer_id,
      kind,
      name,
      city,
      created_at
    )
    VALUES (
      ('f0000001-0001-4001-8001-' || lpad(n::text, 12, '0'))::uuid,
      CASE WHEN n % 3 = 0 THEN uid_c WHEN n % 2 = 0 THEN uid_b ELSE uid_a END,
      CASE WHEN n % 2 = 0 THEN 'organization'::text ELSE 'school'::text END,
      'Placówka seed ' || n::text,
      'Miasto seed ' || n::text,
      now() - (n || ' hours')::interval
    )
    ON CONFLICT (id) DO NOTHING;
  END LOOP;
END
$seed$;