BEGIN;
SELECT plan(9);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_admin_submitted'
  ) = 1,
  'exactly one admin submitted storage policy by name'
);

SELECT ok(
  (
    SELECT pg_get_expr(p.polqual, p.polrelid)
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_admin_submitted'
  ) = $policy$((bucket_id = 'lpa-workshop-files'::text) AND lpa.is_admin() AND (EXISTS ( SELECT 1
   FROM ((lpa.workshop_documents d
     JOIN lpa.workshops w ON ((w.id = d.workshop_id)))
     JOIN lpa.monthly_reports mr ON (((mr.trainer_id = w.trainer_id) AND (mr.month = w.report_month))))
  WHERE ((d.object_key = objects.name) AND (mr.status = 'submitted'::text)))))$policy$,
  'admin submitted policy USING expression matches migration (pg_get_expr)'
);

SELECT ok(
  (
    SELECT p.polcmd = 'r'::"char"
      AND p.polroles = ARRAY[(SELECT oid FROM pg_roles WHERE rolname = 'authenticated')]::oid[]
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_admin_submitted'
  ),
  'admin submitted policy is SELECT for authenticated only'
);

SELECT lives_ok($tap$
  CREATE TEMP TABLE e06_storage_probe (
    admin_id uuid NOT NULL,
    trainer_id uuid NOT NULL,
    other_trainer_id uuid NOT NULL,
    report_id uuid NOT NULL,
    workshop_id uuid NOT NULL,
    object_key text NOT NULL,
    month date NOT NULL
  ) ON COMMIT DROP;
  INSERT INTO e06_storage_probe
  VALUES (
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
    gen_random_uuid(),
  'pending',
    '2026-06-01'::date
  );
$tap$, 'storage probe fixtures');

GRANT SELECT ON e06_storage_probe TO authenticated;

INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
SELECT admin_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e06-admin@example.com', 'unused', now(), '{}'::jsonb, '{}'::jsonb, now(), now()
FROM e06_storage_probe
UNION ALL
SELECT trainer_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e06-trainer@example.com', 'unused', now(), '{}'::jsonb,
  jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
FROM e06_storage_probe
UNION ALL
SELECT other_trainer_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
  'e06-other@example.com', 'unused', now(), '{}'::jsonb,
  jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
FROM e06_storage_probe;

INSERT INTO lpa.user_roles (user_id, role)
SELECT admin_id, 'admin' FROM e06_storage_probe;

ALTER TABLE lpa.trainers DISABLE TRIGGER trainers_guard_profile_only;
UPDATE lpa.trainers
SET
  first_name = 'A',
  last_name = 'B',
  activation_status = 'active'::lpa.activation_status,
  first_reporting_month = (SELECT month FROM e06_storage_probe)
WHERE id = (SELECT trainer_id FROM e06_storage_probe);

UPDATE lpa.trainers
SET
  first_name = 'C',
  last_name = 'D',
  activation_status = 'active'::lpa.activation_status,
  first_reporting_month = (SELECT month FROM e06_storage_probe)
WHERE id = (SELECT other_trainer_id FROM e06_storage_probe);
ALTER TABLE lpa.trainers ENABLE TRIGGER trainers_guard_profile_only;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM e06_storage_probe),
  true
);

INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
SELECT report_id, trainer_id, month, 'workshops', 'open', 1 FROM e06_storage_probe;

INSERT INTO lpa.workshops (
  id, trainer_id, facility_id, organizer, own_pricing, children, teaching_periods,
  delivery_date, delivery_end_date, state
)
SELECT workshop_id, trainer_id, NULL, 'own', 'unpaid', 1, 1, month + 14, month + 14, 'draft'
FROM e06_storage_probe;

RESET role;

UPDATE e06_storage_probe
SET object_key = trainer_id::text || '/' || workshop_id::text || '/probe.pdf';

INSERT INTO storage.objects (id, bucket_id, name, owner, metadata)
SELECT gen_random_uuid(), 'lpa-workshop-files', object_key, trainer_id,
  jsonb_build_object('mimetype', 'application/pdf', 'size', '1024')
FROM e06_storage_probe;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', trainer_id::text, 'role', 'authenticated')::text FROM e06_storage_probe),
  true
);

INSERT INTO lpa.workshop_documents (
  id, workshop_id, trainer_id, object_key, mime_type, size_bytes, original_name, created_by
)
SELECT gen_random_uuid(), workshop_id, trainer_id, object_key,
  'application/pdf', 1024, 'probe.pdf', trainer_id
FROM e06_storage_probe;

RESET role;

ALTER TABLE lpa.monthly_reports DISABLE TRIGGER USER;
UPDATE lpa.monthly_reports
SET status = 'submitted', submitted_at = now()
WHERE id = (SELECT report_id FROM e06_storage_probe);
ALTER TABLE lpa.monthly_reports ENABLE TRIGGER USER;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object('sub', admin_id::text, 'role', 'authenticated')::text,
  true
)
FROM e06_storage_probe;

SELECT is(
  (SELECT count(*)::int FROM storage.objects WHERE name = (SELECT object_key FROM e06_storage_probe)),
  1,
  'admin sees submitted-linked workshop file (AD-87)'
);

RESET role;

ALTER TABLE lpa.monthly_reports DISABLE TRIGGER USER;
UPDATE lpa.monthly_reports SET status = 'open', submitted_at = NULL WHERE id = (SELECT report_id FROM e06_storage_probe);
ALTER TABLE lpa.monthly_reports ENABLE TRIGGER USER;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  json_build_object('sub', admin_id::text, 'role', 'authenticated')::text,
  true
)
FROM e06_storage_probe;

SELECT is(
  (SELECT count(*)::int FROM storage.objects WHERE name = (SELECT object_key FROM e06_storage_probe)),
  0,
  'admin does not see file when report is draft'
);

RESET role;

ALTER TABLE lpa.monthly_reports DISABLE TRIGGER USER;
UPDATE lpa.monthly_reports
SET status = 'submitted', submitted_at = now()
WHERE id = (SELECT report_id FROM e06_storage_probe);
ALTER TABLE lpa.monthly_reports ENABLE TRIGGER USER;

SET LOCAL role authenticated;
SELECT set_config(
  'request.jwt.claims',
  (SELECT json_build_object('sub', other_trainer_id::text, 'role', 'authenticated')::text FROM e06_storage_probe),
  true
);

SELECT is(
  (SELECT count(*)::int FROM storage.objects WHERE name = (SELECT object_key FROM e06_storage_probe)),
  0,
  'other trainer cannot read unrelated workshop file'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_admin_submitted'
      AND pg_get_expr(p.polqual, p.polrelid) LIKE '%service_role%'
  ),
  'admin submitted policy does not reference service_role'
);

SELECT ok(
  (
    SELECT count(*)::int
    FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'storage'
      AND c.relname = 'objects'
      AND p.polname = 'lpa_workshop_files_select_admin_submitted'
      AND p.polpermissive
  ) = 1,
  'admin submitted policy is permissive'
);

SELECT finish();
ROLLBACK;