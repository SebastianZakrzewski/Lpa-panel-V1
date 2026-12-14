-- Baseline of schema lpa, structure only, pulled read-only from the production catalog on 2026-12-14 (no row data).
CREATE SCHEMA IF NOT EXISTS lpa;

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE lpa.activation_status AS ENUM ('pending', 'active', 'inactive');
CREATE TYPE lpa.app_role AS ENUM ('trainer', 'admin');
CREATE TYPE lpa.workshop_organizer AS ENUM ('own', 'foundation');

CREATE TABLE lpa.agreement_rates (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  agreement_id uuid NOT NULL,
  basis text NOT NULL,
  direction text NOT NULL,
  rate_grosz integer NOT NULL,
  valid daterange NOT NULL
);
ALTER TABLE lpa.agreement_rates ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.agreements (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  valid daterange NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE lpa.agreements ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.app_config (
  id boolean DEFAULT true NOT NULL,
  launch_at timestamp with time zone NOT NULL,
  reporting_deadline_day smallint DEFAULT 5 NOT NULL,
  reporting_start_month date DEFAULT '2026-01-01'::date NOT NULL
);
ALTER TABLE lpa.app_config ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.corrections (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  trainer_id uuid NOT NULL,
  report_id uuid NOT NULL,
  item_id uuid,
  reason text NOT NULL,
  status text DEFAULT 'requested'::text NOT NULL,
  resolved_by uuid,
  resolved_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE lpa.corrections ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.export_batch_items (
  batch_id uuid NOT NULL,
  item_id uuid NOT NULL,
  item_version integer NOT NULL,
  amount_grosz integer NOT NULL,
  direction text NOT NULL,
  basis text NOT NULL,
  quantity integer NOT NULL,
  rate_grosz integer NOT NULL
);
ALTER TABLE lpa.export_batch_items ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.export_batches (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  request_key text NOT NULL,
  payload_hash text NOT NULL,
  file_object_key text NOT NULL,
  item_count integer NOT NULL,
  total_trainer_pays_grosz bigint DEFAULT 0 NOT NULL,
  total_foundation_pays_grosz bigint DEFAULT 0 NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE lpa.export_batches ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.facilities (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  owner_trainer_id uuid NOT NULL,
  kind text DEFAULT 'school'::text NOT NULL,
  name text NOT NULL,
  city text,
  address text,
  contact_person text,
  phone text,
  email text,
  notes text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  archived_at timestamp with time zone
);
ALTER TABLE lpa.facilities ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.item_reviews (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  item_id uuid NOT NULL,
  item_version integer NOT NULL,
  decision text NOT NULL,
  reason text,
  actor uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE lpa.item_reviews ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.monthly_reports (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  trainer_id uuid NOT NULL,
  month date NOT NULL,
  kind text DEFAULT 'workshops'::text NOT NULL,
  status text DEFAULT 'open'::text NOT NULL,
  version integer DEFAULT 1 NOT NULL,
  submitted_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE lpa.monthly_reports ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.report_revisions (
  report_id uuid NOT NULL,
  revision integer NOT NULL,
  kind text NOT NULL,
  snapshot jsonb NOT NULL,
  submitted_at timestamp with time zone DEFAULT now() NOT NULL,
  submitted_by uuid NOT NULL
);
ALTER TABLE lpa.report_revisions ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.settlement_item_versions (
  item_id uuid NOT NULL,
  version integer NOT NULL,
  workshop_version integer NOT NULL,
  agreement_id uuid NOT NULL,
  basis text NOT NULL,
  direction text NOT NULL,
  quantity integer NOT NULL,
  rate_grosz integer NOT NULL,
  amount_grosz integer NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  delta_grosz integer DEFAULT 0 NOT NULL
);
ALTER TABLE lpa.settlement_item_versions ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.settlement_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  report_id uuid NOT NULL,
  workshop_id uuid NOT NULL,
  trainer_id uuid NOT NULL,
  status text NOT NULL,
  current_version integer DEFAULT 1 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE lpa.settlement_items ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.trainers (
  id uuid NOT NULL,
  first_name text DEFAULT ''::text NOT NULL,
  last_name text DEFAULT ''::text NOT NULL,
  phone text,
  activation_status lpa.activation_status DEFAULT 'pending'::lpa.activation_status NOT NULL,
  first_reporting_month date,
  final_reporting_month date,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  billing jsonb DEFAULT '{}'::jsonb NOT NULL,
  certification_verified boolean DEFAULT false NOT NULL,
  activated_at timestamp with time zone,
  activated_by uuid,
  email text,
  welcome_email_sent_at timestamp with time zone
);
ALTER TABLE lpa.trainers ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.user_roles (
  user_id uuid NOT NULL,
  role lpa.app_role NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE lpa.user_roles ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.workshop_documents (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  workshop_id uuid NOT NULL,
  trainer_id uuid NOT NULL,
  object_key text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL,
  original_name text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  created_by uuid NOT NULL
);
ALTER TABLE lpa.workshop_documents ENABLE ROW LEVEL SECURITY;
CREATE TABLE lpa.workshops (
  id uuid NOT NULL,
  trainer_id uuid NOT NULL,
  facility_id uuid,
  delivery_date date NOT NULL,
  report_month date GENERATED ALWAYS AS ((date_trunc('month'::text, (delivery_date)::timestamp without time zone))::date) STORED,
  organizer lpa.workshop_organizer,
  children integer,
  teaching_periods integer,
  confirmation_status text DEFAULT 'missing'::text NOT NULL,
  notes text,
  state text DEFAULT 'draft'::text NOT NULL,
  version integer DEFAULT 1 NOT NULL,
  is_historical boolean DEFAULT false NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  foundation_hours integer,
  own_compensation text,
  delivery_end_date date
);
ALTER TABLE lpa.workshops ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpa.agreement_rates ADD CONSTRAINT agreement_rates_basis_check CHECK ((basis = ANY (ARRAY['child'::text, 'hour'::text])));
ALTER TABLE lpa.agreement_rates ADD CONSTRAINT agreement_rates_direction_check CHECK ((direction = ANY (ARRAY['trainer_pays_foundation'::text, 'foundation_pays_trainer'::text])));
ALTER TABLE lpa.agreement_rates ADD CONSTRAINT agreement_rates_no_overlap EXCLUDE USING gist (agreement_id WITH =, basis WITH =, valid WITH &&);
ALTER TABLE lpa.agreement_rates ADD CONSTRAINT agreement_rates_pkey PRIMARY KEY (id);
ALTER TABLE lpa.agreement_rates ADD CONSTRAINT agreement_rates_rate_grosz_check CHECK ((rate_grosz > 0));
ALTER TABLE lpa.agreement_rates ADD CONSTRAINT agreement_rates_valid_nonempty CHECK ((NOT isempty(valid)));
ALTER TABLE lpa.agreements ADD CONSTRAINT agreements_code_key UNIQUE (code);
ALTER TABLE lpa.agreements ADD CONSTRAINT agreements_pkey PRIMARY KEY (id);
ALTER TABLE lpa.agreements ADD CONSTRAINT agreements_valid_nonempty CHECK ((NOT isempty(valid)));
ALTER TABLE lpa.app_config ADD CONSTRAINT app_config_id_check CHECK (id);
ALTER TABLE lpa.app_config ADD CONSTRAINT app_config_pkey PRIMARY KEY (id);
ALTER TABLE lpa.app_config ADD CONSTRAINT app_config_reporting_deadline_day_check CHECK (((reporting_deadline_day >= 1) AND (reporting_deadline_day <= 28)));
ALTER TABLE lpa.app_config ADD CONSTRAINT app_config_reporting_start_month_check CHECK (((date_trunc('month'::text, (reporting_start_month)::timestamp without time zone))::date = reporting_start_month));
ALTER TABLE lpa.app_config ADD CONSTRAINT app_config_singleton CHECK (id);
ALTER TABLE lpa.corrections ADD CONSTRAINT corrections_pkey PRIMARY KEY (id);
ALTER TABLE lpa.corrections ADD CONSTRAINT corrections_reason_nonempty CHECK ((length(TRIM(BOTH FROM reason)) > 0));
ALTER TABLE lpa.corrections ADD CONSTRAINT corrections_status_check CHECK ((status = ANY (ARRAY['requested'::text, 'accepted'::text, 'rejected'::text])));
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_basis_check CHECK ((basis = ANY (ARRAY['child'::text, 'hour'::text])));
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_direction_check CHECK ((direction = ANY (ARRAY['trainer_pays_foundation'::text, 'foundation_pays_trainer'::text])));
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_item_version_check CHECK ((item_version >= 1));
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_item_version_unique UNIQUE (item_id, item_version);
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_pkey PRIMARY KEY (batch_id, item_id, item_version);
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_quantity_check CHECK ((quantity >= 0));
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_rate_grosz_check CHECK ((rate_grosz >= 0));
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_file_object_key_check CHECK ((length(TRIM(BOTH FROM file_object_key)) > 0));
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_item_count_check CHECK ((item_count >= 0));
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_payload_hash_check CHECK ((length(TRIM(BOTH FROM payload_hash)) > 0));
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_pkey PRIMARY KEY (id);
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_request_key_key UNIQUE (request_key);
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_total_foundation_pays_grosz_check CHECK ((total_foundation_pays_grosz >= 0));
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_total_trainer_pays_grosz_check CHECK ((total_trainer_pays_grosz >= 0));
ALTER TABLE lpa.facilities ADD CONSTRAINT facilities_kind_check CHECK ((kind = ANY (ARRAY['school'::text, 'organization'::text])));
ALTER TABLE lpa.facilities ADD CONSTRAINT facilities_name_check CHECK ((length(TRIM(BOTH FROM name)) > 0));
ALTER TABLE lpa.facilities ADD CONSTRAINT facilities_pkey PRIMARY KEY (id);
ALTER TABLE lpa.item_reviews ADD CONSTRAINT item_reviews_decision_check CHECK ((decision = ANY (ARRAY['approve'::text, 'return'::text, 'previously_settled'::text])));
ALTER TABLE lpa.item_reviews ADD CONSTRAINT item_reviews_item_version_check CHECK ((item_version >= 1));
ALTER TABLE lpa.item_reviews ADD CONSTRAINT item_reviews_pkey PRIMARY KEY (id);
ALTER TABLE lpa.item_reviews ADD CONSTRAINT item_reviews_return_requires_reason CHECK (((decision <> 'return'::text) OR (length(TRIM(BOTH FROM reason)) > 0)));
ALTER TABLE lpa.monthly_reports ADD CONSTRAINT monthly_reports_kind_check CHECK ((kind = ANY (ARRAY['workshops'::text, 'zero'::text])));
ALTER TABLE lpa.monthly_reports ADD CONSTRAINT monthly_reports_month_first_of_month CHECK (((date_trunc('month'::text, (month)::timestamp without time zone))::date = month));
ALTER TABLE lpa.monthly_reports ADD CONSTRAINT monthly_reports_pkey PRIMARY KEY (id);
ALTER TABLE lpa.monthly_reports ADD CONSTRAINT monthly_reports_status_check CHECK ((status = ANY (ARRAY['open'::text, 'submitted'::text])));
ALTER TABLE lpa.monthly_reports ADD CONSTRAINT monthly_reports_trainer_month_unique UNIQUE (trainer_id, month);
ALTER TABLE lpa.monthly_reports ADD CONSTRAINT monthly_reports_version_check CHECK ((version >= 1));
ALTER TABLE lpa.report_revisions ADD CONSTRAINT report_revisions_kind_check CHECK ((kind = ANY (ARRAY['workshops'::text, 'zero'::text])));
ALTER TABLE lpa.report_revisions ADD CONSTRAINT report_revisions_pkey PRIMARY KEY (report_id, revision);
ALTER TABLE lpa.report_revisions ADD CONSTRAINT report_revisions_revision_check CHECK ((revision >= 1));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_amount_check CHECK ((amount_grosz = (quantity * rate_grosz)));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_amount_grosz_check CHECK ((amount_grosz >= 0));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_basis_check CHECK ((basis = ANY (ARRAY['child'::text, 'hour'::text])));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_direction_check CHECK ((direction = ANY (ARRAY['trainer_pays_foundation'::text, 'foundation_pays_trainer'::text])));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_pkey PRIMARY KEY (item_id, version);
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_quantity_check CHECK ((quantity >= 0));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_rate_grosz_check CHECK ((rate_grosz > 0));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_version_check CHECK ((version >= 1));
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_workshop_version_check CHECK ((workshop_version >= 1));
ALTER TABLE lpa.settlement_items ADD CONSTRAINT settlement_items_current_version_check CHECK ((current_version >= 1));
ALTER TABLE lpa.settlement_items ADD CONSTRAINT settlement_items_pkey PRIMARY KEY (id);
ALTER TABLE lpa.settlement_items ADD CONSTRAINT settlement_items_status_check CHECK ((status = ANY (ARRAY['eligible'::text, 'review'::text, 'approved'::text, 'returned'::text, 'previously_settled'::text, 'settled'::text])));
ALTER TABLE lpa.settlement_items ADD CONSTRAINT settlement_items_workshop_unique UNIQUE (workshop_id);
ALTER TABLE lpa.trainers ADD CONSTRAINT trainers_active_requires_first_month CHECK (((activation_status <> 'active'::lpa.activation_status) OR (first_reporting_month IS NOT NULL)));
ALTER TABLE lpa.trainers ADD CONSTRAINT trainers_final_month_after_first CHECK (((first_reporting_month IS NULL) OR (final_reporting_month IS NULL) OR (final_reporting_month >= first_reporting_month)));
ALTER TABLE lpa.trainers ADD CONSTRAINT trainers_final_reporting_month_first_of_month CHECK (((final_reporting_month IS NULL) OR ((date_trunc('month'::text, (final_reporting_month)::timestamp without time zone))::date = final_reporting_month)));
ALTER TABLE lpa.trainers ADD CONSTRAINT trainers_first_reporting_month_first_of_month CHECK (((first_reporting_month IS NULL) OR ((date_trunc('month'::text, (first_reporting_month)::timestamp without time zone))::date = first_reporting_month)));
ALTER TABLE lpa.trainers ADD CONSTRAINT trainers_pkey PRIMARY KEY (id);
ALTER TABLE lpa.user_roles ADD CONSTRAINT user_roles_pkey PRIMARY KEY (user_id, role);
ALTER TABLE lpa.workshop_documents ADD CONSTRAINT workshop_documents_object_key_key UNIQUE (object_key);
ALTER TABLE lpa.workshop_documents ADD CONSTRAINT workshop_documents_pkey PRIMARY KEY (id);
ALTER TABLE lpa.workshop_documents ADD CONSTRAINT workshop_documents_size_bytes_check CHECK (((size_bytes > 0) AND (size_bytes <= 10485760)));
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_children_check CHECK (((children IS NULL) OR (children >= 0)));
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_confirmation_status_check CHECK ((confirmation_status = ANY (ARRAY['missing'::text, 'declared'::text, 'uploaded'::text])));
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_delivery_end_date_check CHECK (((delivery_end_date IS NULL) OR (delivery_end_date >= delivery_date)));
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_foundation_hours_check CHECK (((foundation_hours IS NULL) OR (foundation_hours >= 0)));
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_own_compensation_check CHECK (((own_compensation IS NULL) OR (own_compensation = ANY (ARRAY['unpaid'::text, 'paid'::text]))));
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_pkey PRIMARY KEY (id);
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_state_check CHECK ((state = ANY (ARRAY['draft'::text, 'submitted'::text, 'returned'::text])));
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_teaching_periods_check CHECK (((teaching_periods IS NULL) OR (teaching_periods >= 0)));
CREATE OR REPLACE FUNCTION lpa.corrections_guard_admin()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF NOT lpa.is_admin() THEN
    IF TG_OP = 'UPDATE' THEN
      RAISE EXCEPTION 'corrections: trainers cannot update';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.status <> 'requested' THEN
      RAISE EXCEPTION 'corrections: only requested rows can be resolved';
    END IF;
    IF NEW.status NOT IN ('accepted', 'rejected') THEN
      RAISE EXCEPTION 'corrections: admin must set status to accepted or rejected';
    END IF;
    IF NEW.report_id IS DISTINCT FROM OLD.report_id
       OR NEW.trainer_id IS DISTINCT FROM OLD.trainer_id
       OR NEW.item_id IS DISTINCT FROM OLD.item_id
       OR NEW.reason IS DISTINCT FROM OLD.reason
    THEN
      RAISE EXCEPTION 'corrections: immutable fields cannot change on resolve';
    END IF;
    NEW.resolved_by := auth.uid();
    NEW.resolved_at := now();
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.corrections_guard_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  mr lpa.monthly_reports%ROWTYPE;
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'corrections: trainers may only insert';
  END IF;

  IF NEW.trainer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'corrections: trainer_id must match auth.uid()';
  END IF;

  NEW.status := 'requested';
  NEW.resolved_by := NULL;
  NEW.resolved_at := NULL;

  SELECT * INTO STRICT mr
  FROM lpa.monthly_reports
  WHERE id = NEW.report_id;

  IF mr.trainer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'corrections: report must belong to trainer';
  END IF;

  IF mr.status <> 'submitted' THEN
    RAISE EXCEPTION 'corrections: report must be submitted';
  END IF;

  IF NEW.item_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM lpa.settlement_items si
      WHERE si.id = NEW.item_id
        AND si.report_id = NEW.report_id
        AND si.trainer_id = auth.uid()
    ) THEN
      RAISE EXCEPTION 'corrections: item must belong to report and trainer';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.export_batches_set_created_by()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  NEW.created_by := auth.uid();
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.export_tables_block_mutation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'export tables: DELETE not allowed';
  END IF;

  IF TG_OP = 'UPDATE' THEN
  IF NOT lpa.is_admin() THEN
      RAISE EXCEPTION 'export tables: UPDATE not allowed';
    END IF;
    RAISE EXCEPTION 'export tables: UPDATE not allowed';
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.facilities_guard_owner()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF NEW.owner_trainer_id IS DISTINCT FROM OLD.owner_trainer_id THEN
    RAISE EXCEPTION 'facilities: owner_trainer_id cannot be changed';
  END IF;
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.handle_new_lpa_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  start_month date;
BEGIN
  IF NEW.raw_user_meta_data ->> 'app' IS DISTINCT FROM 'lpa' THEN
    RETURN NEW;
  END IF;

  SELECT ac.reporting_start_month
  INTO start_month
  FROM lpa.app_config ac
  WHERE ac.id = true;

  IF start_month IS NULL THEN
    start_month := DATE '2026-01-01';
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
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'last_name', ''),
    NEW.email,
    'active',
    start_month,
    true,
    now()
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO lpa.user_roles (user_id, role)
  VALUES (NEW.id, 'trainer')
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.in_submit_ctx()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'lpa', 'public'
AS $function$
  SELECT COALESCE(current_setting('lpa.submit_ctx', true), '') = 'on';
$function$
;
CREATE OR REPLACE FUNCTION lpa.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM lpa.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'
  );
$function$
;
CREATE OR REPLACE FUNCTION lpa.item_reviews_set_actor()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  NEW.actor := auth.uid();
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.monthly_reports_guard_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.trainer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'monthly_reports: trainer_id must match auth.uid()';
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'open' THEN
      RAISE EXCEPTION 'monthly_reports: new reports must be open';
    END IF;
    RETURN NEW;
  END IF;

  -- Trainers may not touch reports outside atomic submit (T12 corrections are separate).
  IF NOT lpa.in_submit_ctx() THEN
    RAISE EXCEPTION 'monthly_reports: updates require submit context';
  END IF;

  IF OLD.status = 'submitted' THEN
    RAISE EXCEPTION 'monthly_reports: submitted reports are immutable for trainers';
  END IF;

  IF OLD.status <> 'open' OR NEW.status <> 'submitted' THEN
    RAISE EXCEPTION 'monthly_reports: trainers may only transition open to submitted';
  END IF;

  IF NEW.trainer_id IS DISTINCT FROM OLD.trainer_id
     OR NEW.month IS DISTINCT FROM OLD.month
     OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'monthly_reports: immutable fields cannot change on submit';
  END IF;

  IF NEW.submitted_at IS NULL THEN
    NEW.submitted_at := now();
  END IF;

  IF NEW.kind IS DISTINCT FROM OLD.kind AND NEW.kind NOT IN ('workshops', 'zero') THEN
    RAISE EXCEPTION 'monthly_reports: invalid kind';
  END IF;

  IF NEW.version IS DISTINCT FROM OLD.version AND NEW.version <= OLD.version THEN
    RAISE EXCEPTION 'monthly_reports: version must increase on submit';
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.report_revisions_guard_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.submitted_by IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'report_revisions: submitted_by must match auth.uid()';
  END IF;

  IF NOT lpa.in_submit_ctx() THEN
    RAISE EXCEPTION 'report_revisions: insert requires submit context';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM lpa.monthly_reports mr
    WHERE mr.id = NEW.report_id
      AND mr.trainer_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'report_revisions: report not found for trainer';
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.settlement_item_versions_set_delta()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  prev_amount int;
BEGIN
  SELECT v.amount_grosz INTO prev_amount
  FROM lpa.settlement_item_versions v
  WHERE v.item_id = NEW.item_id
    AND v.version < NEW.version
  ORDER BY v.version DESC
  LIMIT 1;

  NEW.delta_grosz := CASE WHEN prev_amount IS NULL THEN 0 ELSE NEW.amount_grosz - prev_amount END;
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.settlement_item_versions_validate()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'lpa'
AS $function$
DECLARE
  w lpa.workshops%ROWTYPE;
  expected_basis text;
  expected_quantity int;
  rate_row lpa.agreement_rates%ROWTYPE;
BEGIN
  SELECT wsh.* INTO STRICT w
  FROM lpa.settlement_items si
  JOIN lpa.workshops wsh ON wsh.id = si.workshop_id
  WHERE si.id = NEW.item_id;

  IF w.organizer IS NULL OR w.delivery_date IS NULL THEN
    RAISE EXCEPTION 'settlement_item_versions: workshop missing organizer or delivery_date';
  END IF;

  IF w.organizer = 'own' THEN
    expected_basis := 'child';
    IF COALESCE(w.own_compensation, 'unpaid') = 'unpaid' THEN
      expected_quantity := 0;
    ELSE
      expected_quantity := COALESCE(w.children, 0);
    END IF;
  ELSE
    expected_basis := 'hour';
    expected_quantity := COALESCE(w.foundation_hours, 0);
  END IF;

  IF NEW.basis IS DISTINCT FROM expected_basis THEN
    RAISE EXCEPTION 'settlement_item_versions: basis does not match workshop organizer';
  END IF;

  IF NEW.quantity IS DISTINCT FROM expected_quantity THEN
    RAISE EXCEPTION 'settlement_item_versions: quantity does not match workshop counts';
  END IF;

  SELECT ar.* INTO rate_row
  FROM lpa.agreement_rates ar
  INNER JOIN lpa.agreements ag ON ag.id = ar.agreement_id
  WHERE ar.agreement_id = NEW.agreement_id
    AND ar.basis = NEW.basis
    AND ar.direction = NEW.direction
    AND ar.rate_grosz = NEW.rate_grosz
    AND ag.valid @> w.delivery_date
    AND ar.valid @> w.delivery_date
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'settlement_item_versions: rate does not match agreement on delivery date';
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.settlement_items_guard_admin()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF NOT lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
  -- T9
    IF OLD.status IN ('review', 'eligible')
       AND NEW.status IN ('approved', 'returned')
    THEN
      RETURN NEW;
    END IF;

    IF OLD.status = 'review' AND NEW.status = 'previously_settled' THEN
      RETURN NEW;
    END IF;

    -- T12: accounting confirmed settlement
    IF OLD.status = 'approved' AND NEW.status = 'settled' THEN
      RETURN NEW;
    END IF;

    -- T12: after adjustment, item re-enters export pipeline
    IF OLD.status = 'settled' AND NEW.status = 'eligible' THEN
      RETURN NEW;
    END IF;

    RAISE EXCEPTION 'settlement_items: invalid admin status transition from % to %', OLD.status, NEW.status;
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.settlement_items_guard_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  w lpa.workshops%ROWTYPE;
  mr lpa.monthly_reports%ROWTYPE;
  computed_status text;
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.trainer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'settlement_items: trainer_id must match auth.uid()';
  END IF;

  IF NOT lpa.in_submit_ctx() THEN
    RAISE EXCEPTION 'settlement_items: write requires submit context';
  END IF;

  SELECT * INTO STRICT mr FROM lpa.monthly_reports WHERE id = NEW.report_id;
  SELECT * INTO STRICT w FROM lpa.workshops WHERE id = NEW.workshop_id;

  IF mr.trainer_id IS DISTINCT FROM auth.uid()
     OR w.trainer_id IS DISTINCT FROM mr.trainer_id
     OR w.trainer_id IS DISTINCT FROM NEW.trainer_id
  THEN
    RAISE EXCEPTION 'settlement_items: workshop must belong to report trainer';
  END IF;

  IF w.report_month IS DISTINCT FROM mr.month THEN
    RAISE EXCEPTION 'settlement_items: workshop report_month must match report month';
  END IF;

  computed_status := CASE WHEN w.is_historical THEN 'review' ELSE 'eligible' END;

  IF TG_OP = 'INSERT' THEN
    NEW.status := computed_status;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.report_id IS DISTINCT FROM OLD.report_id
       OR NEW.workshop_id IS DISTINCT FROM OLD.workshop_id
       OR NEW.trainer_id IS DISTINCT FROM OLD.trainer_id
    THEN
      RAISE EXCEPTION 'settlement_items: report_id, workshop_id, trainer_id are immutable';
    END IF;

    IF NEW.current_version IS DISTINCT FROM OLD.current_version THEN
      IF NEW.current_version <> OLD.current_version + 1 THEN
        RAISE EXCEPTION 'settlement_items: current_version may only increase by 1';
      END IF;
    END IF;

    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF OLD.status <> 'returned' OR NEW.status IS DISTINCT FROM computed_status THEN
        RAISE EXCEPTION 'settlement_items: status may only move from returned to eligible or review';
      END IF;
    ELSIF NEW.current_version IS NOT DISTINCT FROM OLD.current_version THEN
      RAISE EXCEPTION 'settlement_items: no permitted field changes';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.settlement_items_sync_workshop_on_return()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'returned'
     AND OLD.status IS DISTINCT FROM 'returned'
  THEN
    UPDATE lpa.workshops w
    SET state = 'returned'
    WHERE w.id = NEW.workshop_id
      AND w.state = 'submitted';
  END IF;
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.sync_trainer_email_from_auth()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    UPDATE lpa.trainers
    SET email = NEW.email
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.sync_workshop_confirmation_on_documents()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  ws_id uuid;
  doc_count int;
  cur_status text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    ws_id := NEW.workshop_id;
  ELSE
    ws_id := OLD.workshop_id;
  END IF;

  SELECT count(*)::int
  INTO doc_count
  FROM lpa.workshop_documents d
  WHERE d.workshop_id = ws_id;

  SELECT w.confirmation_status
  INTO cur_status
  FROM lpa.workshops w
  WHERE w.id = ws_id;

  IF ws_id IS NULL OR cur_status IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF doc_count >= 1 THEN
    IF cur_status IS DISTINCT FROM 'uploaded' THEN
      UPDATE lpa.workshops
      SET confirmation_status = 'uploaded'
      WHERE id = ws_id;
    END IF;
  ELSIF TG_OP = 'DELETE' AND cur_status = 'uploaded' THEN
    UPDATE lpa.workshops
    SET confirmation_status = 'missing'
    WHERE id = ws_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.trainers_guard_profile_only()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  -- Nested trigger (e.g. sync_trainer_email_from_auth after auth.users UPDATE): allow email write.
  -- Direct client UPDATE on lpa.trainers runs at depth 1, so trainers still cannot change email themselves.
  IF pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;

  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'trainers: only administrators may change login email';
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
CREATE OR REPLACE FUNCTION lpa.workshop_documents_set_trainer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  ws_trainer uuid;
BEGIN
  SELECT w.trainer_id
  INTO ws_trainer
  FROM lpa.workshops w
  WHERE w.id = NEW.workshop_id;

  IF ws_trainer IS NULL THEN
    RAISE EXCEPTION 'workshop_documents: workshop not found';
  END IF;

  NEW.trainer_id := ws_trainer;
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.workshops_apply_historical()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  launch_day date;
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  SELECT (ac.launch_at AT TIME ZONE 'Europe/Warsaw')::date
  INTO launch_day
  FROM lpa.app_config ac
  WHERE ac.id = true;

  IF launch_day IS NULL THEN
    RAISE EXCEPTION 'workshops: app_config.launch_at is not configured';
  END IF;

  NEW.is_historical := NEW.delivery_date < launch_day;
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.workshops_guard_confirmation_status()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
DECLARE
  doc_count int;
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.confirmation_status = 'uploaded' THEN
      RAISE EXCEPTION 'workshops: confirmation_status uploaded is set by document sync only';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.confirmation_status IS DISTINCT FROM OLD.confirmation_status THEN
    IF NEW.confirmation_status = 'uploaded' THEN
      RAISE EXCEPTION 'workshops: confirmation_status uploaded is set by document sync only';
    END IF;

    IF OLD.confirmation_status = 'uploaded' THEN
      SELECT count(*)::int
      INTO doc_count
      FROM lpa.workshop_documents d
      WHERE d.workshop_id = NEW.id;

      IF doc_count > 0 THEN
        RAISE EXCEPTION 'workshops: cannot change confirmation_status while documents are attached';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.workshops_guard_state()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE'
     AND OLD.state = 'returned'
     AND NEW.state = 'returned'
     AND NEW.trainer_id = auth.uid()
  THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE'
     AND lpa.in_submit_ctx()
     AND NEW.trainer_id = auth.uid()
     AND OLD.state IN ('draft', 'returned')
     AND NEW.state = 'submitted'
  THEN
    RETURN NEW;
  END IF;

  IF NEW.state <> 'draft' THEN
    RAISE EXCEPTION 'workshops: trainers may only use state draft';
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.workshops_guard_trainer_and_facility()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.trainer_id IS DISTINCT FROM OLD.trainer_id THEN
    RAISE EXCEPTION 'workshops: trainer_id cannot be changed';
  END IF;

  IF NEW.facility_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM lpa.facilities f
      WHERE f.id = NEW.facility_id
        AND f.owner_trainer_id = NEW.trainer_id
    ) THEN
      RAISE EXCEPTION 'workshops: facility must belong to the same trainer';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION lpa.workshops_guard_version()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'lpa', 'public'
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' AND pg_trigger_depth() > 1 THEN
    NEW.version := OLD.version;
    RETURN NEW;
  END IF;

  IF lpa.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.version := 1;
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.version := OLD.version + 1;
  END IF;

  RETURN NEW;
END;
$function$
;
ALTER TABLE lpa.agreement_rates ADD CONSTRAINT agreement_rates_agreement_id_fkey FOREIGN KEY (agreement_id) REFERENCES lpa.agreements(id) ON DELETE RESTRICT;
ALTER TABLE lpa.corrections ADD CONSTRAINT corrections_item_id_fkey FOREIGN KEY (item_id) REFERENCES lpa.settlement_items(id) ON DELETE RESTRICT;
ALTER TABLE lpa.corrections ADD CONSTRAINT corrections_report_id_fkey FOREIGN KEY (report_id) REFERENCES lpa.monthly_reports(id) ON DELETE RESTRICT;
ALTER TABLE lpa.corrections ADD CONSTRAINT corrections_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES auth.users(id);
ALTER TABLE lpa.corrections ADD CONSTRAINT corrections_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES lpa.trainers(id) ON DELETE RESTRICT;
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_batch_id_fkey FOREIGN KEY (batch_id) REFERENCES lpa.export_batches(id) ON DELETE RESTRICT;
ALTER TABLE lpa.export_batch_items ADD CONSTRAINT export_batch_items_item_id_fkey FOREIGN KEY (item_id) REFERENCES lpa.settlement_items(id) ON DELETE RESTRICT;
ALTER TABLE lpa.export_batches ADD CONSTRAINT export_batches_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT;
ALTER TABLE lpa.facilities ADD CONSTRAINT facilities_owner_trainer_id_fkey FOREIGN KEY (owner_trainer_id) REFERENCES lpa.trainers(id) ON DELETE RESTRICT;
ALTER TABLE lpa.item_reviews ADD CONSTRAINT item_reviews_actor_fkey FOREIGN KEY (actor) REFERENCES auth.users(id);
ALTER TABLE lpa.item_reviews ADD CONSTRAINT item_reviews_item_id_fkey FOREIGN KEY (item_id) REFERENCES lpa.settlement_items(id) ON DELETE RESTRICT;
ALTER TABLE lpa.monthly_reports ADD CONSTRAINT monthly_reports_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES lpa.trainers(id) ON DELETE RESTRICT;
ALTER TABLE lpa.report_revisions ADD CONSTRAINT report_revisions_report_id_fkey FOREIGN KEY (report_id) REFERENCES lpa.monthly_reports(id) ON DELETE RESTRICT;
ALTER TABLE lpa.report_revisions ADD CONSTRAINT report_revisions_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES auth.users(id);
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_agreement_id_fkey FOREIGN KEY (agreement_id) REFERENCES lpa.agreements(id) ON DELETE RESTRICT;
ALTER TABLE lpa.settlement_item_versions ADD CONSTRAINT settlement_item_versions_item_id_fkey FOREIGN KEY (item_id) REFERENCES lpa.settlement_items(id) ON DELETE RESTRICT;
ALTER TABLE lpa.settlement_items ADD CONSTRAINT settlement_items_report_id_fkey FOREIGN KEY (report_id) REFERENCES lpa.monthly_reports(id) ON DELETE RESTRICT;
ALTER TABLE lpa.settlement_items ADD CONSTRAINT settlement_items_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES lpa.trainers(id) ON DELETE RESTRICT;
ALTER TABLE lpa.settlement_items ADD CONSTRAINT settlement_items_workshop_id_fkey FOREIGN KEY (workshop_id) REFERENCES lpa.workshops(id) ON DELETE RESTRICT;
ALTER TABLE lpa.trainers ADD CONSTRAINT trainers_activated_by_fkey FOREIGN KEY (activated_by) REFERENCES auth.users(id);
ALTER TABLE lpa.trainers ADD CONSTRAINT trainers_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE lpa.user_roles ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE lpa.workshop_documents ADD CONSTRAINT workshop_documents_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT;
ALTER TABLE lpa.workshop_documents ADD CONSTRAINT workshop_documents_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES lpa.trainers(id) ON DELETE RESTRICT;
ALTER TABLE lpa.workshop_documents ADD CONSTRAINT workshop_documents_workshop_id_fkey FOREIGN KEY (workshop_id) REFERENCES lpa.workshops(id) ON DELETE CASCADE;
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES lpa.facilities(id) ON DELETE RESTRICT;
ALTER TABLE lpa.workshops ADD CONSTRAINT workshops_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES lpa.trainers(id) ON DELETE RESTRICT;

CREATE INDEX agreement_rates_agreement_basis_idx ON lpa.agreement_rates USING btree (agreement_id, basis);
CREATE INDEX corrections_status_created_idx ON lpa.corrections USING btree (status, created_at DESC) WHERE (status = 'requested'::text);
CREATE INDEX corrections_trainer_id_created_idx ON lpa.corrections USING btree (trainer_id, created_at DESC);
CREATE INDEX export_batches_created_at_idx ON lpa.export_batches USING btree (created_at DESC);
CREATE INDEX facilities_owner_trainer_id_idx ON lpa.facilities USING btree (owner_trainer_id);
CREATE INDEX item_reviews_item_id_created_idx ON lpa.item_reviews USING btree (item_id, created_at DESC);
CREATE INDEX monthly_reports_trainer_idx ON lpa.monthly_reports USING btree (trainer_id);
CREATE INDEX settlement_items_report_idx ON lpa.settlement_items USING btree (report_id);
CREATE INDEX settlement_items_trainer_idx ON lpa.settlement_items USING btree (trainer_id);
CREATE INDEX workshop_documents_workshop_id_idx ON lpa.workshop_documents USING btree (workshop_id);
CREATE INDEX workshops_trainer_report_month_idx ON lpa.workshops USING btree (trainer_id, report_month);

CREATE VIEW lpa.missing_reports AS  WITH trainer_bounds AS (
         SELECT t.id AS trainer_id,
            t.first_name,
            t.last_name,
            t.email,
            t.first_reporting_month,
            t.final_reporting_month
           FROM lpa.trainers t
          WHERE ((t.first_reporting_month IS NOT NULL) AND (t.activation_status = ANY (ARRAY['active'::lpa.activation_status, 'inactive'::lpa.activation_status])))
        ), obligation_months AS (
         SELECT tb_1.trainer_id,
            (gs.gs)::date AS month
           FROM (trainer_bounds tb_1
             CROSS JOIN LATERAL generate_series((tb_1.first_reporting_month)::timestamp with time zone, (COALESCE(tb_1.final_reporting_month, (date_trunc('month'::text, CURRENT_TIMESTAMP))::date))::timestamp with time zone, '1 mon'::interval) gs(gs))
        ), historical_submitted AS (
         SELECT mr.trainer_id,
            mr.month AS hist_month
           FROM (lpa.monthly_reports mr
             JOIN trainer_bounds tb_1 ON ((tb_1.trainer_id = mr.trainer_id)))
          WHERE ((mr.status = 'submitted'::text) AND (mr.month < tb_1.first_reporting_month) AND ((mr.kind = 'zero'::text) OR (NOT (EXISTS ( SELECT 1
                   FROM (lpa.settlement_items si
                     JOIN lpa.workshops w ON ((w.id = si.workshop_id)))
                  WHERE ((si.report_id = mr.id) AND (NOT w.is_historical)))))))
        ), excluded_months AS (
         SELECT DISTINCT hs.trainer_id,
            (excl.series)::date AS month
           FROM ((historical_submitted hs
             JOIN trainer_bounds tb_1 ON ((tb_1.trainer_id = hs.trainer_id)))
             CROSS JOIN LATERAL generate_series((((hs.hist_month + '1 mon'::interval))::date)::timestamp with time zone, (((tb_1.first_reporting_month - '1 mon'::interval))::date)::timestamp with time zone, '1 mon'::interval) excl(series))
        ), submitted_reports AS (
         SELECT monthly_reports.trainer_id,
            monthly_reports.month
           FROM lpa.monthly_reports
          WHERE (monthly_reports.status = 'submitted'::text)
        )
 SELECT om.trainer_id,
    om.month,
    tb.first_name,
    tb.last_name,
    tb.email,
    tb.first_reporting_month,
    tb.final_reporting_month
   FROM (((obligation_months om
     JOIN trainer_bounds tb ON ((tb.trainer_id = om.trainer_id)))
     LEFT JOIN submitted_reports sr ON (((sr.trainer_id = om.trainer_id) AND (sr.month = om.month))))
     LEFT JOIN excluded_months em ON (((em.trainer_id = om.trainer_id) AND (em.month = om.month))))
  WHERE ((sr.month IS NULL) AND (em.month IS NULL));;
CREATE TRIGGER corrections_guard_admin BEFORE UPDATE ON lpa.corrections FOR EACH ROW EXECUTE FUNCTION lpa.corrections_guard_admin();
CREATE TRIGGER corrections_guard_trainer BEFORE INSERT ON lpa.corrections FOR EACH ROW EXECUTE FUNCTION lpa.corrections_guard_trainer();
CREATE TRIGGER corrections_set_updated_at BEFORE UPDATE ON lpa.corrections FOR EACH ROW EXECUTE FUNCTION lpa.set_updated_at();
CREATE TRIGGER export_batch_items_block_mutation BEFORE DELETE OR UPDATE ON lpa.export_batch_items FOR EACH ROW EXECUTE FUNCTION lpa.export_tables_block_mutation();
CREATE TRIGGER export_batches_block_mutation BEFORE DELETE OR UPDATE ON lpa.export_batches FOR EACH ROW EXECUTE FUNCTION lpa.export_tables_block_mutation();
CREATE TRIGGER export_batches_set_created_by BEFORE INSERT ON lpa.export_batches FOR EACH ROW EXECUTE FUNCTION lpa.export_batches_set_created_by();
CREATE TRIGGER facilities_guard_owner BEFORE UPDATE ON lpa.facilities FOR EACH ROW EXECUTE FUNCTION lpa.facilities_guard_owner();
CREATE TRIGGER facilities_set_updated_at BEFORE UPDATE ON lpa.facilities FOR EACH ROW EXECUTE FUNCTION lpa.set_updated_at();
CREATE TRIGGER item_reviews_set_actor BEFORE INSERT ON lpa.item_reviews FOR EACH ROW EXECUTE FUNCTION lpa.item_reviews_set_actor();
CREATE TRIGGER monthly_reports_guard_trainer BEFORE INSERT OR UPDATE ON lpa.monthly_reports FOR EACH ROW EXECUTE FUNCTION lpa.monthly_reports_guard_trainer();
CREATE TRIGGER monthly_reports_set_updated_at BEFORE UPDATE ON lpa.monthly_reports FOR EACH ROW EXECUTE FUNCTION lpa.set_updated_at();
CREATE TRIGGER on_auth_user_created_lpa AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION lpa.handle_new_lpa_user();
CREATE TRIGGER on_auth_user_email_updated_lpa AFTER UPDATE OF email ON auth.users FOR EACH ROW EXECUTE FUNCTION lpa.sync_trainer_email_from_auth();
CREATE TRIGGER report_revisions_guard_trainer BEFORE INSERT ON lpa.report_revisions FOR EACH ROW EXECUTE FUNCTION lpa.report_revisions_guard_trainer();
CREATE TRIGGER settlement_item_versions_set_delta BEFORE INSERT ON lpa.settlement_item_versions FOR EACH ROW EXECUTE FUNCTION lpa.settlement_item_versions_set_delta();
CREATE TRIGGER settlement_item_versions_validate BEFORE INSERT ON lpa.settlement_item_versions FOR EACH ROW EXECUTE FUNCTION lpa.settlement_item_versions_validate();
CREATE TRIGGER settlement_items_guard_admin BEFORE UPDATE ON lpa.settlement_items FOR EACH ROW EXECUTE FUNCTION lpa.settlement_items_guard_admin();
CREATE TRIGGER settlement_items_guard_trainer BEFORE INSERT OR UPDATE ON lpa.settlement_items FOR EACH ROW EXECUTE FUNCTION lpa.settlement_items_guard_trainer();
CREATE TRIGGER settlement_items_set_updated_at BEFORE UPDATE ON lpa.settlement_items FOR EACH ROW EXECUTE FUNCTION lpa.set_updated_at();
CREATE TRIGGER settlement_items_sync_workshop_on_return AFTER UPDATE OF status ON lpa.settlement_items FOR EACH ROW EXECUTE FUNCTION lpa.settlement_items_sync_workshop_on_return();
CREATE TRIGGER sync_workshop_confirmation_on_documents AFTER INSERT OR DELETE ON lpa.workshop_documents FOR EACH ROW EXECUTE FUNCTION lpa.sync_workshop_confirmation_on_documents();
CREATE TRIGGER trainers_guard_profile_only BEFORE UPDATE ON lpa.trainers FOR EACH ROW EXECUTE FUNCTION lpa.trainers_guard_profile_only();
CREATE TRIGGER trainers_set_updated_at BEFORE UPDATE ON lpa.trainers FOR EACH ROW EXECUTE FUNCTION lpa.set_updated_at();
CREATE TRIGGER workshop_documents_set_trainer BEFORE INSERT ON lpa.workshop_documents FOR EACH ROW EXECUTE FUNCTION lpa.workshop_documents_set_trainer();
CREATE TRIGGER workshops_apply_historical BEFORE INSERT OR UPDATE OF delivery_date ON lpa.workshops FOR EACH ROW EXECUTE FUNCTION lpa.workshops_apply_historical();
CREATE TRIGGER workshops_guard_confirmation_status BEFORE INSERT OR UPDATE ON lpa.workshops FOR EACH ROW EXECUTE FUNCTION lpa.workshops_guard_confirmation_status();
CREATE TRIGGER workshops_guard_state BEFORE INSERT OR UPDATE ON lpa.workshops FOR EACH ROW EXECUTE FUNCTION lpa.workshops_guard_state();
CREATE TRIGGER workshops_guard_trainer_and_facility BEFORE INSERT OR UPDATE ON lpa.workshops FOR EACH ROW EXECUTE FUNCTION lpa.workshops_guard_trainer_and_facility();
CREATE TRIGGER workshops_guard_version BEFORE INSERT OR UPDATE ON lpa.workshops FOR EACH ROW EXECUTE FUNCTION lpa.workshops_guard_version();
CREATE TRIGGER workshops_set_updated_at BEFORE UPDATE ON lpa.workshops FOR EACH ROW EXECUTE FUNCTION lpa.set_updated_at();
CREATE POLICY agreement_rates_delete_admin ON lpa.agreement_rates AS PERMISSIVE FOR DELETE TO authenticated USING (lpa.is_admin());
CREATE POLICY agreement_rates_insert_admin ON lpa.agreement_rates AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (lpa.is_admin());
CREATE POLICY agreement_rates_select_authenticated ON lpa.agreement_rates AS PERMISSIVE FOR SELECT TO authenticated USING (true);
CREATE POLICY agreement_rates_update_admin ON lpa.agreement_rates AS PERMISSIVE FOR UPDATE TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY agreements_delete_admin ON lpa.agreements AS PERMISSIVE FOR DELETE TO authenticated USING (lpa.is_admin());
CREATE POLICY agreements_insert_admin ON lpa.agreements AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (lpa.is_admin());
CREATE POLICY agreements_select_authenticated ON lpa.agreements AS PERMISSIVE FOR SELECT TO authenticated USING (true);
CREATE POLICY agreements_update_admin ON lpa.agreements AS PERMISSIVE FOR UPDATE TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY app_config_select_authenticated ON lpa.app_config AS PERMISSIVE FOR SELECT TO authenticated USING (true);
CREATE POLICY app_config_write_admin ON lpa.app_config AS PERMISSIVE FOR ALL TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY corrections_insert_own ON lpa.corrections AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((trainer_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM lpa.monthly_reports mr
  WHERE ((mr.id = corrections.report_id) AND (mr.trainer_id = auth.uid()) AND (mr.status = 'submitted'::text))))));
CREATE POLICY corrections_select_admin ON lpa.corrections AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY corrections_select_own ON lpa.corrections AS PERMISSIVE FOR SELECT TO authenticated USING ((trainer_id = auth.uid()));
CREATE POLICY corrections_update_admin ON lpa.corrections AS PERMISSIVE FOR UPDATE TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY export_batch_items_admin_insert ON lpa.export_batch_items AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (lpa.is_admin());
CREATE POLICY export_batch_items_admin_select ON lpa.export_batch_items AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY export_batches_admin_insert ON lpa.export_batches AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (lpa.is_admin());
CREATE POLICY export_batches_admin_select ON lpa.export_batches AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY facilities_insert_active_trainer ON lpa.facilities AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((lpa.is_admin() OR ((owner_trainer_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM lpa.trainers t
  WHERE ((t.id = auth.uid()) AND (t.activation_status = 'active'::lpa.activation_status)))))));
CREATE POLICY facilities_select_admin ON lpa.facilities AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY facilities_select_owner ON lpa.facilities AS PERMISSIVE FOR SELECT TO authenticated USING ((owner_trainer_id = auth.uid()));
CREATE POLICY facilities_update_admin ON lpa.facilities AS PERMISSIVE FOR UPDATE TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY facilities_update_owner ON lpa.facilities AS PERMISSIVE FOR UPDATE TO authenticated USING ((owner_trainer_id = auth.uid())) WITH CHECK ((owner_trainer_id = auth.uid()));
CREATE POLICY item_reviews_insert_admin ON lpa.item_reviews AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (lpa.is_admin());
CREATE POLICY item_reviews_select_admin ON lpa.item_reviews AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY item_reviews_select_owner ON lpa.item_reviews AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM lpa.settlement_items si
  WHERE ((si.id = item_reviews.item_id) AND (si.trainer_id = auth.uid())))));
CREATE POLICY lpa_confirmations_delete_admin ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = 'confirmations'::text) AND lpa.is_admin()));
CREATE POLICY lpa_confirmations_delete_owner ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = 'confirmations'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text) AND (NOT (EXISTS ( SELECT 1
   FROM (lpa.workshop_documents d
     JOIN lpa.workshops w ON ((w.id = d.workshop_id)))
  WHERE ((d.object_key = objects.name) AND (w.state <> ALL (ARRAY['draft'::text, 'returned'::text]))))))));
CREATE POLICY lpa_confirmations_select_admin ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING (((bucket_id = 'confirmations'::text) AND lpa.is_admin()));
CREATE POLICY lpa_exports_insert_admin ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'exports'::text) AND lpa.is_admin() AND ((storage.foldername(name))[1] = 'batches'::text)));
CREATE POLICY lpa_exports_select_admin ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING (((bucket_id = 'exports'::text) AND lpa.is_admin()));
CREATE POLICY monthly_reports_all_admin ON lpa.monthly_reports AS PERMISSIVE FOR ALL TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY monthly_reports_insert_owner ON lpa.monthly_reports AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((trainer_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM lpa.trainers t
  WHERE ((t.id = auth.uid()) AND (t.activation_status = 'active'::lpa.activation_status))))));
CREATE POLICY monthly_reports_select_admin ON lpa.monthly_reports AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY monthly_reports_select_owner ON lpa.monthly_reports AS PERMISSIVE FOR SELECT TO authenticated USING ((trainer_id = auth.uid()));
CREATE POLICY monthly_reports_update_owner ON lpa.monthly_reports AS PERMISSIVE FOR UPDATE TO authenticated USING ((trainer_id = auth.uid())) WITH CHECK ((trainer_id = auth.uid()));
CREATE POLICY report_revisions_all_admin ON lpa.report_revisions AS PERMISSIVE FOR ALL TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY report_revisions_insert_owner ON lpa.report_revisions AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((submitted_by = auth.uid()) AND lpa.in_submit_ctx() AND (EXISTS ( SELECT 1
   FROM lpa.monthly_reports mr
  WHERE ((mr.id = report_revisions.report_id) AND (mr.trainer_id = auth.uid()))))));
CREATE POLICY report_revisions_select_admin ON lpa.report_revisions AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY report_revisions_select_owner ON lpa.report_revisions AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM lpa.monthly_reports mr
  WHERE ((mr.id = report_revisions.report_id) AND (mr.trainer_id = auth.uid())))));
CREATE POLICY settlement_item_versions_all_admin ON lpa.settlement_item_versions AS PERMISSIVE FOR ALL TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY settlement_item_versions_insert_owner ON lpa.settlement_item_versions AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((lpa.in_submit_ctx() AND (EXISTS ( SELECT 1
   FROM lpa.settlement_items si
  WHERE ((si.id = settlement_item_versions.item_id) AND (si.trainer_id = auth.uid()))))));
CREATE POLICY settlement_item_versions_select_admin ON lpa.settlement_item_versions AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY settlement_item_versions_select_owner ON lpa.settlement_item_versions AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM lpa.settlement_items si
  WHERE ((si.id = settlement_item_versions.item_id) AND (si.trainer_id = auth.uid())))));
CREATE POLICY settlement_items_all_admin ON lpa.settlement_items AS PERMISSIVE FOR ALL TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY settlement_items_insert_owner ON lpa.settlement_items AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((trainer_id = auth.uid()) AND lpa.in_submit_ctx() AND (EXISTS ( SELECT 1
   FROM (lpa.monthly_reports mr
     JOIN lpa.workshops w ON ((w.id = settlement_items.workshop_id)))
  WHERE ((mr.id = settlement_items.report_id) AND (mr.trainer_id = auth.uid()) AND (w.trainer_id = auth.uid()) AND (w.report_month = mr.month))))));
CREATE POLICY settlement_items_select_admin ON lpa.settlement_items AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY settlement_items_select_owner ON lpa.settlement_items AS PERMISSIVE FOR SELECT TO authenticated USING ((trainer_id = auth.uid()));
CREATE POLICY settlement_items_update_owner ON lpa.settlement_items AS PERMISSIVE FOR UPDATE TO authenticated USING (((trainer_id = auth.uid()) AND lpa.in_submit_ctx())) WITH CHECK (((trainer_id = auth.uid()) AND lpa.in_submit_ctx()));
CREATE POLICY trainers_select_admin ON lpa.trainers AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY trainers_select_own ON lpa.trainers AS PERMISSIVE FOR SELECT TO authenticated USING ((id = auth.uid()));
CREATE POLICY trainers_update_admin ON lpa.trainers AS PERMISSIVE FOR UPDATE TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY trainers_update_own ON lpa.trainers AS PERMISSIVE FOR UPDATE TO authenticated USING ((id = auth.uid())) WITH CHECK ((id = auth.uid()));
CREATE POLICY user_roles_delete_admin ON lpa.user_roles AS PERMISSIVE FOR DELETE TO authenticated USING (lpa.is_admin());
CREATE POLICY user_roles_insert_admin ON lpa.user_roles AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (lpa.is_admin());
CREATE POLICY user_roles_select_admin ON lpa.user_roles AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY user_roles_select_own ON lpa.user_roles AS PERMISSIVE FOR SELECT TO authenticated USING ((user_id = auth.uid()));
CREATE POLICY workshop_documents_delete_admin ON lpa.workshop_documents AS PERMISSIVE FOR DELETE TO authenticated USING (lpa.is_admin());
CREATE POLICY workshop_documents_delete_owner ON lpa.workshop_documents AS PERMISSIVE FOR DELETE TO authenticated USING (((trainer_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM lpa.workshops w
  WHERE ((w.id = workshop_documents.workshop_id) AND (w.trainer_id = auth.uid()) AND (w.state = ANY (ARRAY['draft'::text, 'returned'::text])))))));
CREATE POLICY workshop_documents_insert_owner ON lpa.workshop_documents AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((trainer_id = auth.uid()) AND (created_by = auth.uid()) AND (EXISTS ( SELECT 1
   FROM lpa.workshops w
  WHERE ((w.id = workshop_documents.workshop_id) AND (w.trainer_id = auth.uid()) AND (w.state = ANY (ARRAY['draft'::text, 'returned'::text])))))));
CREATE POLICY workshop_documents_select_admin ON lpa.workshop_documents AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY workshop_documents_select_owner ON lpa.workshop_documents AS PERMISSIVE FOR SELECT TO authenticated USING ((trainer_id = auth.uid()));
CREATE POLICY workshops_delete_admin ON lpa.workshops AS PERMISSIVE FOR DELETE TO authenticated USING (lpa.is_admin());
CREATE POLICY workshops_delete_owner_draft ON lpa.workshops AS PERMISSIVE FOR DELETE TO authenticated USING (((trainer_id = auth.uid()) AND (state = 'draft'::text)));
CREATE POLICY workshops_insert_active_trainer ON lpa.workshops AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((lpa.is_admin() OR ((trainer_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM lpa.trainers t
  WHERE ((t.id = auth.uid()) AND (t.activation_status = 'active'::lpa.activation_status)))))));
CREATE POLICY workshops_select_admin ON lpa.workshops AS PERMISSIVE FOR SELECT TO authenticated USING (lpa.is_admin());
CREATE POLICY workshops_select_owner ON lpa.workshops AS PERMISSIVE FOR SELECT TO authenticated USING ((trainer_id = auth.uid()));
CREATE POLICY workshops_update_admin ON lpa.workshops AS PERMISSIVE FOR UPDATE TO authenticated USING (lpa.is_admin()) WITH CHECK (lpa.is_admin());
CREATE POLICY workshops_update_owner ON lpa.workshops AS PERMISSIVE FOR UPDATE TO authenticated USING (((trainer_id = auth.uid()) AND (state = ANY (ARRAY['draft'::text, 'returned'::text])))) WITH CHECK ((trainer_id = auth.uid()));

GRANT INSERT, UPDATE, DELETE, SELECT ON lpa.agreement_rates TO authenticated;
GRANT SELECT, DELETE, INSERT, UPDATE ON lpa.agreements TO authenticated;
GRANT SELECT ON lpa.app_config TO authenticated;
GRANT SELECT, UPDATE, INSERT ON lpa.corrections TO authenticated;
GRANT SELECT, INSERT ON lpa.export_batch_items TO authenticated;
GRANT INSERT, SELECT ON lpa.export_batches TO authenticated;
GRANT SELECT, INSERT, UPDATE ON lpa.facilities TO authenticated;
GRANT INSERT, SELECT ON lpa.item_reviews TO authenticated;
GRANT SELECT ON lpa.missing_reports TO authenticated;
GRANT SELECT ON lpa.missing_reports TO service_role;
GRANT INSERT, SELECT, UPDATE ON lpa.monthly_reports TO authenticated;
GRANT INSERT, SELECT ON lpa.report_revisions TO authenticated;
GRANT INSERT, SELECT ON lpa.settlement_item_versions TO authenticated;
GRANT INSERT, SELECT, UPDATE ON lpa.settlement_items TO authenticated;
GRANT UPDATE, SELECT ON lpa.trainers TO authenticated;
GRANT DELETE, SELECT, INSERT ON lpa.user_roles TO authenticated;
GRANT INSERT, DELETE, SELECT ON lpa.workshop_documents TO authenticated;
GRANT SELECT, DELETE, INSERT, UPDATE ON lpa.workshops TO authenticated;
GRANT USAGE ON SCHEMA lpa TO authenticated;
GRANT USAGE ON SCHEMA lpa TO service_role;
GRANT UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, INSERT, SELECT ON lpa.trainers TO service_role;
GRANT TRUNCATE, REFERENCES, TRIGGER, INSERT, SELECT, UPDATE, DELETE ON lpa.user_roles TO service_role;
