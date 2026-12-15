-- Deterministic E02 fixtures. @example.com only. No production copies.
-- Trainer A: complete facility. Trainer B: incomplete facility. Trainer C: empty company name.

DO $seed$
DECLARE
  uid_a uuid := 'a0000001-0001-4001-8001-000000000001';
  uid_b uuid := 'a0000001-0001-4001-8001-000000000002';
  uid_c uuid := 'a0000001-0001-4001-8001-000000000003';
BEGIN
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES
    (uid_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'trener-a@example.com', crypt('haslo1234', gen_salt('bf')), now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
    (uid_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'trener-b@example.com', crypt('haslo1234', gen_salt('bf')), now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()),
    (uid_c, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'trener-c@example.com', crypt('haslo1234', gen_salt('bf')), now(), '{}'::jsonb,
      jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now())
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO lpa.trainers (id, first_name, last_name, activation_status, first_reporting_month, company_name)
  VALUES
    (uid_a, 'A', 'Test', 'active', date_trunc('month', now())::date, 'Firma przykładowa A'),
    (uid_b, 'B', 'Test', 'active', date_trunc('month', now())::date, 'Firma przykładowa B'),
    (uid_c, 'C', 'Test', 'active', date_trunc('month', now())::date, NULL)
  ON CONFLICT (id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    activation_status = EXCLUDED.activation_status;

  INSERT INTO lpa.facilities (
    id, owner_trainer_id, kind, name, city, postal_code, address, phone, email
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
      'placowka-a@example.com'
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
      NULL
    )
  ON CONFLICT (id) DO NOTHING;
END
$seed$;